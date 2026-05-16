const express = require("express")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const app = express()
app.use(express.json())

const notes=[{
    id:1,
    text: "first note", 
    checkboxes:[
        {
            "id":1,
            "task":"clean house",
            "status": "pending"
        }
    ]
}]
const users=[]
app.post('/user/register', (req, res)=>{
    try{
        const {username,password}=req.body;
        if(!username || !password){
            res.status(400).json({
                success:false,
                data:null,
                error:"username and password are required"
            })
        }
        const existinguser=users.find((user)=>user.username===username);
        if(existinguser){
            res.status(400).json({
                success:false,
                data:null,
                error:"user name already exists"
            })
        }
        const hashedPassword=bcrypt.hashSync(password, 10)
        const newUser={
            id:users.length+1,
            username,
            password:hashedPassword
        }
        users.push(newUser)
        res.status(200).json({
            success:true,
            message:"user registered successfully",
            data:newUser
        })
    }catch(error){
        res.status(500).json({
            success:false,
            data:null,
            error:error.message || "internal server error"
    })
}
//note: whatever we are gveing in the body i.e. username and password need to be strings never just a numericals
})

app.post("/user/login", (req, res)=>{
    try{
        const {username,password}=req.body;
        const user=users.find((user)=>user.username===username);
        if(!user){
            return res.status(400).json({
                success:false,
                data:null,
                error:"user not found! Please register"
            })
        }
        const isPasswordValid=bcrypt.compareSync(password, user.password);
        if(!isPasswordValid){
            return res.status(400).json({
                success:false,
                data:null,
                error:"invalid password"
            })
        }
  
        const token = jwt.sign({id: user.id, username: user.username}, "secretkey", {expiresIn: "1h"})

        res.status(200).json({
            success:true,
            error: "login successful",
            data: user,
                token
        })
    }catch(error){
        res.status(500).json({
            success:false,
            error:error.message || "Something went wrong"
        })
    }
})

const autenticateToken=(req, res, next)=>{
    const authNumber=req.headers["authorization"];
    if(!authNumber){
        return res.status(401).json({
            success:false,
            error: "token is required"
        })
    }
    jwt.verify(authNumber, "secretkey", (err, user)=>{
        if(err){
            return res.status(403).json({
                success:false,
                error: "invalid token"
            })
        }
        req.user=user;
        next();
    })
}
app.use(autenticateToken)
app.get('/notes',(req,res) =>{ 
    res.status(200).json ({ 
        success: true, 
        data: notes, 
        error: null 
    }) 
})
app.post("/notes", (req, res)=>{
    const body=req.body;
    const {id, text, checkboxes}=body;
    //body.id,
    //body.text
    notes.push({
        id,
        text,
        checkboxes
    })
    res.status(200).json({
        success:true,data:notes,error:null
    })
})


//localhost:8888/notes/1
//path params
app.get('/notes/:id', (req, res)=>{
    const id=parseInt(req.params.id);
    const filterednotes=notes.filter((item)=>item.id===id);
    res.status(200).json({"success": true, data:filterednotes})
})

//QUERY PARAM
app.get('/note/query', (req, res) => {
    const hasText = req.query.hasText === "true";
    console.log(hasText);
    
    const filtered = notes.filter((note) => {
        if (hasText) {
            return note.text !== ""; // Checks if text is not empty
        }
        return note.text === ""; // Checks if text is exactly empty
    });
    
    res.status(200).json({ "success": true, data: filtered });
});
app.listen(8888, ()=>{
    console.log("server running on http://localhost:8888")
})