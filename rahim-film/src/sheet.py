import sys,cv2,numpy as np
from paths import OUT
L=[cv2.imread(f) for f in sys.argv[3:]]; c=int(sys.argv[2]); w=int(1900/c); L=[cv2.resize(i,(w,w*i.shape[0]//i.shape[1]),interpolation=3) for i in L]
while len(L)%c: L.append(np.zeros_like(L[0]))
cv2.imwrite(f'{OUT}/{sys.argv[1]}',np.vstack([np.hstack(L[i:i+c]) for i in range(0,len(L),c)]))
