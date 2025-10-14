import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Grid, Card, CardContent, Typography, Button, TextField, Box } from '@mui/material';
import './App.css';

function App() {
  const [posts, setPosts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [page, setPage] = useState(1);
  const [showLogin, setShowLogin] = useState(true);
  const [showRegister, setShowRegister] = useState(false);
  const [newPost, setNewPost] = useState('');
  const [replyText, setReplyText] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ username: '', password: '' });

  const getPosts = async () => {
    axios.get(`http://hyeumine.com/forumGetPosts.php?page=${page}`)
      .then((response) => {
        setPosts(response.data);
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => {
        console.log("Cleaning Up...");
      });
  };

  const loginUser = async (e) => {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('username', loginForm.username);
    formData.append('password', loginForm.password);
    
    axios.post('http://hyeumine.com/forumLogin.php', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
      .then((response) => {
        if (response.data && response.data.success === true && response.data.user) {
          setCurrentUser(response.data.user);
          setShowLogin(false);
          setLoginForm({ username: '', password: '' });
        } else {
          alert('Invalid credentials');
        }
      })
      .catch((err) => {
        console.log(err);
        alert('Login failed: ' + err.message);
      })
      .finally(() => {
        console.log("Cleaning Up...");
      });
  };

  const registerUser = async (e) => {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('username', registerForm.username);
    formData.append('password', registerForm.password);
    
    axios.post('http://hyeumine.com/forumCreateUser.php', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
      .then((response) => {
        if (response.data) {
          setCurrentUser(response.data);
          setShowRegister(false);
          setShowLogin(false);
          setRegisterForm({ username: '', password: '' });
        } else {
          alert('Registration failed');
        }
      })
      .catch((err) => {
        console.log(err);
        alert('Registration failed: ' + err.message);
      })
      .finally(() => {
        console.log("Cleaning Up...");
      });
  };

  const createPost = async (e) => {
    e.preventDefault();
    if (!currentUser || !newPost.trim()) return;
    
    const formData = new FormData();
    formData.append('id', currentUser.id);
    formData.append('post', newPost);
    
    axios.post('http://hyeumine.com/forumNewPost.php', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
      .then((response) => {
        if (response.data.success) {
          setNewPost('');
          getPosts();
        }
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => {
        console.log("Cleaning Up...");
      });
  };

  const deletePost = async (postId) => {
    axios.get(`http://hyeumine.com/forumDeletePost.php?id=${postId}`)
      .then((response) => {
        if (response.data.success) {
          getPosts();
        }
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => {
        console.log("Cleaning Up...");
      });
  };

  const replyToPost = async (e) => {
    e.preventDefault();
    if (!currentUser || !replyText.trim() || !replyingTo) return;

    const formData = new FormData();
    formData.append('user_id', currentUser.id);
    formData.append('post_id', replyingTo);
    formData.append('reply', replyText);

    axios.post('http://hyeumine.com/forumReplyPost.php', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
      .then((response) => {
        if (response.data.success) {
          setReplyText('');
          setReplyingTo(null);
          getPosts();
        }
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => {
        console.log("Cleaning Up...");
      });
  };

  const deleteReply = async (replyId) => {
    axios.get(`http://hyeumine.com/forumDeleteReply.php?id=${replyId}`)
      .then((response) => {
        if (response.data.success) {
          getPosts();
        }
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => {
        console.log("Cleaning Up...");
      });
  };

  const logout = () => {
    setCurrentUser(null);
    setShowLogin(true);
  };

  useEffect(() => {
    if (currentUser) {
      getPosts();
    }
  }, [page, currentUser]);

  return (
    <div className="App">
      <Typography variant="h3" component="h1" gutterBottom>
        Forum App
      </Typography>
      {currentUser && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="h6" component="span">
            Welcome, {currentUser.username}!
          </Typography>
          <Button variant="outlined" color="secondary" onClick={logout} sx={{ ml: 2 }}>
            Logout
          </Button>
        </Box>
      )}

      {/* Login/Register Forms */}
      {!currentUser && (
        <Box sx={{ maxWidth: 400, mx: 'auto', mt: 4 }}>
          {showLogin && !showRegister && (
            <Card sx={{ p: 3 }}>
              <Typography variant="h4" component="h2" gutterBottom>
                Login
              </Typography>
              <Box component="form" onSubmit={loginUser} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                  type="text"
                  label="Username"
                  variant="outlined"
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({...loginForm, username: e.target.value})}
                  required
                  fullWidth
                />
                <TextField
                  type="password"
                  label="Password"
                  variant="outlined"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                  required
                  fullWidth
                />
                <Button type="submit" variant="contained" color="primary" size="large">
                  Login
                </Button>
              </Box>
              <Typography variant="body2" sx={{ mt: 2 }}>
                Don't have an account?{' '}
                <Button 
                  variant="text" 
                  onClick={() => {setShowRegister(true); setShowLogin(false);}}
                  sx={{ textTransform: 'none' }}
                >
                  Register here
                </Button>
              </Typography>
            </Card>
          )}

          {showRegister && (
            <Card sx={{ p: 3 }}>
              <Typography variant="h4" component="h2" gutterBottom>
                Register
              </Typography>
              <Box component="form" onSubmit={registerUser} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                  type="text"
                  label="Username"
                  variant="outlined"
                  value={registerForm.username}
                  onChange={(e) => setRegisterForm({...registerForm, username: e.target.value})}
                  required
                  fullWidth
                />
                <TextField
                  type="password"
                  label="Password"
                  variant="outlined"
                  value={registerForm.password}
                  onChange={(e) => setRegisterForm({...registerForm, password: e.target.value})}
                  required
                  fullWidth
                />
                <Button type="submit" variant="contained" color="primary" size="large">
                  Register
                </Button>
              </Box>
              <Typography variant="body2" sx={{ mt: 2 }}>
                Already have an account?{' '}
                <Button 
                  variant="text" 
                  onClick={() => {setShowLogin(true); setShowRegister(false);}}
                  sx={{ textTransform: 'none' }}
                >
                  Login here
                </Button>
              </Typography>
            </Card>
          )}
        </Box>
      )}

      {/* Main Forum Content */}
      {currentUser && (
        <Box sx={{ mt: 4 }}>
          {/* Create New Post */}
          <Card sx={{ mb: 3, p: 2 }}>
            <Typography variant="h5" component="h3" gutterBottom>
              Create New Post
            </Typography>
            <Box component="form" onSubmit={createPost} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                multiline
                rows={4}
                placeholder="What's on your mind?"
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
                variant="outlined"
                required
                fullWidth
              />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button type="submit" variant="contained" color="primary">
                  Post
                </Button>
              </Box>
            </Box>
          </Card>

          {/* Posts List */}
          <Box>
            <Typography variant="h5" component="h3" gutterBottom>
              Forum Posts
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2, mb: 2 }}>
              <Button 
                variant="outlined"
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
              >
                Previous
              </Button>
              <Typography variant="body1">Page {page}</Typography>
              <Button 
                variant="outlined"
                onClick={() => setPage(page + 1)}
              >
                Next
              </Button>
            </Box>

            <div>
              {posts.map((post) => (
                <Card key={post.id} sx={{ margin: 2, padding: 1 }}>
                  <CardContent>
                    <Grid container spacing={2}>
                      {/* Column 1 - Post Content */}
                      <Grid item xs={12} md={8}>
                        <Box>
                          <Typography variant="h6" component="div" gutterBottom>
                            <strong>{post.user}</strong> - {post.date}
                            {currentUser.id === post.uid && (
                              <Button 
                                size="small" 
                                color="error" 
                                onClick={() => deletePost(post.id)}
                                sx={{ ml: 2 }}
                              >
                                Delete
                              </Button>
                            )}
                          </Typography>
                          <Typography variant="body1" sx={{ mb: 2 }}>
                            {post.post}
                          </Typography>
                          
                          {/* Reply Button */}
                          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <Button 
                              variant="outlined" 
                              size="small"
                              onClick={() => setReplyingTo(replyingTo === post.id ? null : post.id)}
                            >
                              {replyingTo === post.id ? 'Cancel Reply' : 'Reply'}
                            </Button>
                          </Box>

                          {/* Reply Form */}
                          {replyingTo === post.id && (
                            <Box component="form" onSubmit={replyToPost} sx={{ mt: 2 }}>
                              <TextField
                                fullWidth
                                multiline
                                rows={3}
                                placeholder="Write your reply..."
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                required
                                sx={{ mb: 1 }}
                              />
                              <Button type="submit" variant="contained" size="small">
                                Submit Reply
                              </Button>
                            </Box>
                          )}
                        </Box>
                      </Grid>

                      {/* Right Column - Replies Section */}
                      <Grid item xs={12} md={4}>
                        {post.reply && post.reply.length > 0 && (
                          <Box>
                            <Typography variant="h6" gutterBottom>
                              Replies:
                            </Typography>
                            {post.reply.map((reply) => (
                              <Card key={reply.id} variant="outlined" sx={{ mb: 1, p: 1 }}>
                                <Typography variant="subtitle2">
                                  <strong>{reply.user}</strong> - {reply.date}
                                  {currentUser.id === reply.uid && (
                                    <Button 
                                      size="small" 
                                      color="error" 
                                      onClick={() => deleteReply(reply.id)}
                                      sx={{ ml: 1, fontSize: '0.7rem' }}
                                    >
                                      Delete
                                    </Button>
                                  )}
                                </Typography>
                                <Typography variant="body2" sx={{ mt: 0.5 }}>
                                  {reply.reply}
                                </Typography>
                              </Card>
                            ))}
                          </Box>
                        )}
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              ))}
            </div>
          </Box>
        </Box>
      )}
    </div>
  );
}

export default App;
