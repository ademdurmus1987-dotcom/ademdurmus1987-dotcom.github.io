import os
HERE=os.path.dirname(os.path.abspath(__file__))
ASSETS=os.path.join(HERE,'..','assets')
MH=os.environ.get('MH_DATA','/home/user/makehumancommunity/makehuman/makehuman/data')
OUT=os.environ.get('RF_OUT','/tmp/claude-0/s/362245636191/scratchpad/out')
os.makedirs(OUT,exist_ok=True); os.makedirs(ASSETS,exist_ok=True)
