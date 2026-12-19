## Rebuild
Run python build.py (Python 3).
To retrain, extract dataset.zip in the parent folder so ../dataset contains the WAVs.
Install numpy, scikit-learn and Node.js, run python train.py then python build.py.
To regenerate cat.js, save the OpenCV XML as ../cat.xml then run python convert.py.
https://raw.githubusercontent.com/opencv/opencv/4.x/data/haarcascades/haarcascade_frontalcatface.xml
Copyright Joseph Howse, notice and redistribution terms retained in cat.js and HTML.

## Data and limits
Ludovico, L.A., Ntalampiras, S., Presti, G., Cannas, S., Battini, M., Mattiello, S.
(2020). CatMeows 1.0.2 https://doi.org/10.5281/zenodo.4008297
CC BY 4.0 https://creativecommons.org/licenses/by/4.0/
Mirror https://huggingface.co/datasets/zeddez/CatMeows
Three unmodified WAV examples included. Derived spectral features and random forest.
439/440 calls passed the periodicity filter. Leave-one-cat-out (21 IDs) top-1 accuracy
54%, majority baseline 50.3%, macro F1 0.45. Recall brushing 44%, food 18%, isolation 74%.
Measured before abstention. Unvalidated for out-of-domain audio, other breeds or devices.
Not a species, emotion or medical classifier. Speech is imaginative paraphrase.
A frontal face cascade periodically anchors fixed image regions. Local brightness
differences during active audio are compared with a central reference strip.
This does not prove mouth opening, emotional state or vocal source. Video observations
do not train or change the audio classifier. No real paired video validation yet.


## Visual cues in Live
motion.js tracks an estimated chest patch or a user-selected point with a local
texture search. Changes near both eyes or the mouth are compared with a reference
strip. A 1.1 second coincidence rule links regional and body motion. Background
patches screen for some global shifts. These are heuristics, not validated
communication labels. A moving object, occlusion or lighting can cause errors.
Run node test-motion.cjs for synthetic checks. Audio accuracy does not apply here.
