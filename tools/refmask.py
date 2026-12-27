"""Cut the cat out of the guide's grey background. Writes work/<name>_mask.png"""
import cv2, numpy as np, sys
def mask(path):
    im=cv2.imread(path).astype(np.float32)
    lab=cv2.cvtColor((im/255).astype(np.float32),cv2.COLOR_BGR2LAB)
    # smooth background estimate from the border pixels / big blur of bright grey
    bg=np.median(lab.reshape(-1,3),0)
    d=np.linalg.norm((lab-bg)*np.array([1,1.6,1.6]),axis=2)
    m=(d>7).astype(np.uint8)
    # drop ground shadow: slightly darker, same hue
    dl=lab[...,0]-bg[0]; dc=np.linalg.norm(lab[...,1:]-bg[1:],axis=2)
    shadow=(dl<0)&(dl>-32)&(dc<6)
    m[shadow]=0
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((4,4),np.uint8))
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
    n,l,s,_=cv2.connectedComponentsWithStats(m)
    out=np.zeros_like(m)
    for i in range(1,n):
        if s[i,4]>4000: out[l==i]=1
    # fill holes
    inv=1-out; n,l,s,_=cv2.connectedComponentsWithStats(inv)
    for i in range(1,n):
        if s[i,4]<600: out[l==i]=1
    return out
if __name__=='__main__':
    for n in ['cat-turnaround','cat-poses','cat-faces']:
        m=mask(f'reference/{n}.png'); cv2.imwrite(f'work/{n}_mask.png',m*255); print(n,m.mean())
