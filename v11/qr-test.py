from pathlib import Path
import cv2, json,base64
data,_,_=cv2.QRCodeDetector().detectAndDecode(cv2.imread('v11/test/QR.png'))
assert data.startswith('MatchPaws demo '), 'Unreadable code'
fields=json.loads(base64.b64decode(data.split()[-1]))
assert fields[1:5]==['Rafi',0,10,30]
print('PASS decoded QR PNG, correct campaign, food, goal and pledge',fields)
