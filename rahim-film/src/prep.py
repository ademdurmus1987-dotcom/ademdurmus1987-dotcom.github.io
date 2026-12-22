import sys,time; from hand import bake
t=time.time(); bake(sys.argv[1]); print('bake',time.time()-t)
