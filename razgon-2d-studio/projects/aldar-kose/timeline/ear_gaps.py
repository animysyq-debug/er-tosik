import json
from earshot import api
V='input/voiceover.mp3'
for a,b,lab in [(437,447,'gap after whisper row70'),(296.3,299.5,'missing Токта row50?'),(82.9,84.9,'Ұзақ пауза 1'),(434.6,436.6,'row70 whisper'),(395,410,'singing'),(5,7,'early'),(639,642,'end Пікірге жаз?')]:
    r=api.describe(V,start=a,end=b,top=6)
    s=json.dumps(r,ensure_ascii=False)
    print(lab, a, b, s[:700], '\n', flush=True)
