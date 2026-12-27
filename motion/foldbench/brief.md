# Foldbench · One sheet

A 42-second film in 16:9 at 24 fps. Scatter machined nuts across a drafting table, pass a single sheet over them and trace the template. Present the editor's flat, folded and rotated views, show a real oversize warning and auto-fit result, then focus on the test line. All app captures come from the browser test. The sheet in the opening is illustrative. The printed template in the demo is the actual SVG.

Use the warm paper and forest-green palette from the product. The spoken script in captions.vtt is performed by an OpenAI Sound synthetic voice. Motion Studio times the hardware clicks and page sweeps.
The fold sequence uses the application’s actual renderer, driven from the playhead at every subframe. tools/film.py prepares the shared renderer from the two source modules. The surrounding UI comes from browser captures.
