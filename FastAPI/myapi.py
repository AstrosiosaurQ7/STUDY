from fastapi import FastAPI, Path


## create FastAPI instance
app = FastAPI()

students = {1: {"name": "John", "age": 17, "grade": "A"},
            2: {"name": "Matrix", "age": 16, "grade": "B"}}


## create root path
@app.get("/")
def read_root():
    return {"Hello": "World"}

## create path to get student by id
@app.get("/student/{student_id}") # ◀️装饰函数 decorator
# 🔝app这个实例 也就是FastAPI内置了很多函数
# 例如.get()  post()  put() delete() 等等
def read_student(student_id: int = Path(..., description="The ID of the student to retrieve")):
    return students[student_id]

