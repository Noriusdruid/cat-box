import cv2,numpy as np,sys
def grid(img,x0,y0,x1,y1,s,step=20,major=100):
    r=cv2.resize(img[y0:y1,x0:x1],None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC)
    for x in range((x0//step+1)*step,x1,step):
        X=int((x-x0)*s); cv2.line(r,(X,0),(X,r.shape[0]),(255,160,0) if x%major else (0,200,0),1); cv2.putText(r,str(x),(X+2,10),0,.35,(0,0,200),1)
    for y in range((y0//step+1)*step,y1,step):
        Y=int((y-y0)*s); cv2.line(r,(0,Y),(r.shape[1],Y),(255,160,0) if y%major else (0,200,0),1); cv2.putText(r,str(y),(2,Y-2),0,.35,(0,0,200),1)
    return r
