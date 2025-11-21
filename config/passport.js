const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');
require('dotenv').config();


module.exports = (passport) => {
  // Only configure Google OAuth if credentials are provided
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && 
      process.env.GOOGLE_CLIENT_ID !== 'demo_client_id' &&
      process.env.GOOGLE_CLIENT_SECRET !== 'demo_client_secret' &&
      process.env.GOOGLE_CLIENT_ID !== 'your_google_client_id_here' &&
      process.env.GOOGLE_CLIENT_SECRET !== 'your_google_client_secret_here') {
    
    passport.use(new GoogleStrategy({
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "/auth/google/callback"
    },
  async (accessToken, refreshToken, profile, done) => {
    try {
      let user = await User.findOne({ googleId: profile.id });
      
      if (user) {
        return done(null, user);
      } else {
        // Check if user exists with same email
        let existingUser = await User.findOne({ email: profile.emails[0].value });
        
        if (existingUser) {
          // Link Google account to existing user
          existingUser.googleId = profile.id;
          existingUser.profilePicture = profile.photos[0].value;
          await existingUser.save();
          return done(null, existingUser);
        }
        
        // Create new user
        const newUser = new User({
          googleId: profile.id,
          username: profile.emails[0].value.split('@')[0] + '_' + profile.id.slice(-4), // Generate unique username
          name: profile.displayName,
          email: profile.emails[0].value,
          profilePicture: profile.photos[0].value,
          role: 'customer'
        });
        
        const savedUser = await newUser.save();
        return done(null, savedUser);
      }
    } catch (error) {
      console.error('Error in Google Strategy:', error);
      return done(error, null);
    }
  }));
  } else {
    console.log('⚠️  Google OAuth not configured. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env file.');
  }

  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id);
      done(null, user);
    } catch (error) {
      done(error, null);
    }
  });
};

