const express = require("express");
const User = require("../models/Users");
const router = express.Router();

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const middleware = require("../middleware/middleware")


router.get("/users", async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/addUser", async (req, res) => {
  try {

    if(await User.findOne({ email: req.body.email })){
        return res.status(400).json({ error: "Email already exists"});
    }

    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    const newUser = new User({ ...req.body, password: hashedPassword });
    await newUser.save();
    res.json({ message: "User added successfully", newUser });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email});
    const isMatch = await bcrypt.compare(password, user.password);
    
    if(!user){
        return  res.status(400).json({ error: "User not found"});
    }

    if(!isMatch){
        return res.status(400).json({ error: "Invalid credentials"});
    }
    
    user.isOnline = true;
    user.lastActive = new Date();
    await user.save();

    const token = jwt.sign(
        { id: user._id, email: user.email, role: user.role },
        process.env.JWT_SECRET || 'secretJWTKey', 
        { expiresIn: '1h' }
    )

    res.json({ message: "Login successful", token });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// router.get("/getUser/:id", async (req, res) => {
//   try {
//     const user = await User.findById(req.params.id);
//     if (!user) {
//         return res.status(404).json({ message: "User not found" });
//     }
//     res.json(user);
//     } catch (err) {
//     res.status(500).json({ message: err.message });
//     }
// });

router.get("/userInfo", middleware, async (req, res) => {
  try{
    const user = await User.findById(req.user.id).select('-password');

    if(!user){
        return res.status(404).json({ message: "User not found" });
    }

    user.lastActive = new Date();
    await user.save();

    res.json(user);
  }catch(err){
    res.status(500).json({ message: err.message });
  }
})

router.post("/logout", middleware,  async (req, res) => {
  try{
    const user = await User.findById(req.user.id);
    if(user){
      user.isOnline = false;
      await user.save();
    }
    res.json({ message: "Logout successful" });
  } catch(err){
    res.status(500).json({ message: err.message });
  }
});

router.get("/onlineUsers", middleware, async (req, res) => {
  try{
    const onlineCount = await User.countDocuments({ isOnline: true});
    res.json({ onlineCount });
  } catch(err) {
    res.status(500).json({ message: err.message })
  }
});


module.exports = router;
