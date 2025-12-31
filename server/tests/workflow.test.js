const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server'); // Import the app
require('dotenv').config();

// Use the same URI for testing (or a specific test DB if you have one)
const TEST_MONGO_URI = process.env.MONGO_URI; 

let userToken = '';
let clubId = '';
let postId = '';

// 1. Connect to DB before tests start
beforeAll(async () => {
  // Check if already connected to avoid errors
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(TEST_MONGO_URI);
  }
});

// 2. Clean up DB connection after tests finish
afterAll(async () => {
  await mongoose.disconnect(); // Close the connection cleanly
});

describe('ReBond Full User Workflow', () => {

  // TEST 1: Registration
  it('Should register a new user', async () => {
    // Unique email to prevent "User already exists" errors on repeat runs
    const uniqueEmail = `testbot_${Date.now()}@test.com`; 
    
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'TestBot',
        email: uniqueEmail,
        password: 'password123'
      });
    
    // Debugging: If this fails, log the error
    if (res.statusCode !== 200) {
        console.log("Register Error:", res.body);
    }

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('token');
    
    // Save email/password for the Login test to use
    process.env.TEST_EMAIL = uniqueEmail;
  });

  // TEST 2: Login
  it('Should login the user', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: process.env.TEST_EMAIL, // Use the email we just created
        password: 'password123'
      });

    if (res.statusCode !== 200) console.log("Login Error:", res.body);

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('token');
    userToken = res.body.token; 
  });

  // TEST 3: Create Club
  it('Should create a new club', async () => {
    const res = await request(app)
      .post('/api/clubs')
      .set('Authorization', userToken) // Send the token
      .send({
        name: `Auto Club ${Date.now()}`, // Unique name
        category: 'Sci-Fi',
        description: 'Created by a robot',
        isPrivate: false
      });

    if (res.statusCode !== 200) console.log("Create Club Error:", res.body);

    expect(res.statusCode).toEqual(200);
    clubId = res.body._id; 
  });

  // TEST 4: Post Message
  it('Should post a message to the club', async () => {
    const res = await request(app)
      .post(`/api/posts/${clubId}`)
      .set('Authorization', userToken)
      .send({
        content: 'Hello from the test suite!'
      });

    if (res.statusCode !== 200) console.log("Post Error:", res.body);

    expect(res.statusCode).toEqual(200);
    expect(res.body.content).toEqual('Hello from the test suite!');
    postId = res.body._id;
  });

  // TEST 5: Delete Account (Cleanup)
  it('Should delete the account and cleanup data', async () => {
    const res = await request(app)
      .delete('/api/auth/delete-account')
      .set('Authorization', userToken);

    if (res.statusCode !== 200) console.log("Delete Account Error:", res.body);

    expect(res.statusCode).toEqual(200);
    expect(res.body.msg).toEqual('Account deleted successfully');
  });

});