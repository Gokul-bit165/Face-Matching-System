@echo off
set KMP_DUPLICATE_LIB_OK=TRUE
cd c:\Users\gokul\face-macthing\proctor-prototype\backend
conda activate base
uvicorn main:app --reload --port 8001
