import sys
from pathlib import Path
import numpy as np

def features(srs):
    x=np.asarray(srs,dtype=np.float32).reshape(2,2,16,64,2)
    return np.log((x*x).sum(-1).mean(-1)+1e-12).ravel()

def fit(X,y):
    mean=X.mean(0)
    scale=np.maximum(X.std(0),1e-6)
    z=(X-mean)/scale
    z=np.column_stack([z,np.ones(len(z))])
    w=np.linalg.solve(z.T@z+1.5*np.eye(z.shape[1]),z.T@np.eye(6)[y])
    return mean,scale,w[:-1],w[-1]

def main(root):
    import torch
    from converge_kit.config import BEAM_IDS,TaskConfig
    from converge_kit.data import load_recordings
    from converge_kit.steps import timeline,srs_tensor
    from converge_kit.targets import task2_targets
    X,y=[],[]
    for rec in load_recordings(Path(root)):
        t=timeline(rec,2)
        for i,label in enumerate(task2_targets(rec,TaskConfig())):
            if label<0:continue
            X.append(features(srs_tensor(rec.H,t.srs[i])))
            y.append(label)
    stats=fit(np.stack(X),np.array(y))
    class Beam(torch.nn.Module):
        def __init__(self):
            super().__init__()
            for k,v in zip(('mean','scale','weights','bias'),stats):
                self.register_buffer(k,torch.as_tensor(v,dtype=torch.float32))
            self.register_buffer('ids',torch.tensor(BEAM_IDS,dtype=torch.int64))
        def forward(self,srs):
            z=srs.reshape(2,2,16,64,2).square().sum(-1).mean(-1)
            x=(torch.log(z+1e-12).flatten()-self.mean)/self.scale
            scores=x@self.weights+self.bias
            return self.ids[torch.topk(scores,2).indices]
    torch.onnx.export(Beam().eval(),(torch.zeros(2,2,1024,2),),'model.onnx',
                      input_names=['srs'],output_names=['beams'],opset_version=17,
                      dynamo=False,external_data=False)
if __name__=='__main__': main(sys.argv[1])
