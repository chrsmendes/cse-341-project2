const express = require('express');
const mongoose = require('mongoose');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json');
const session = require('express-session');
const passport = require('passport');
const { Strategy: GitHubStrategy } = require('passport-github2');
const User = require('./models/User');
const authMiddleware = require('./middleware/auth');
require('dotenv').config();

const app = express();

app.use(express.json());

const sessionSecret = process.env.SESSION_SECRET || 'change_this_session_secret';

app.use(session({
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 1000 * 60 * 60 // 1 hour
  }
}));

app.use(passport.initialize());
app.use(passport.session());

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err);
  }
});

const { GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, GITHUB_CALLBACK_URL } = process.env;

if (GITHUB_CLIENT_ID && GITHUB_CLIENT_SECRET && GITHUB_CALLBACK_URL) {
  passport.use(new GitHubStrategy({
    clientID: GITHUB_CLIENT_ID,
    clientSecret: GITHUB_CLIENT_SECRET,
    callbackURL: GITHUB_CALLBACK_URL,
    scope: ['user:email']
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      const primaryEmail = profile.emails && profile.emails.length > 0
        ? profile.emails.find((e) => e.primary)?.value || profile.emails[0].value
        : null;
      const fallbackEmail = profile._json?.email || (profile.username ? `${profile.username}@users.noreply.github.com` : `github_${profile.id}@users.noreply.github.com`);
      const email = (primaryEmail || fallbackEmail)?.toLowerCase();

      let user = await User.findOne({ $or: [
        { oauthId: profile.id, provider: 'github' },
        email ? { email } : null
      ].filter(Boolean) });

      if (!user) {
        user = await User.create({
          name: profile.displayName || profile.username,
          email,
          provider: 'github',
          oauthId: profile.id
        });
      } else {
        if (!user.oauthId) {
          user.oauthId = profile.id;
        }
        if (!user.provider || user.provider === 'local') {
          user.provider = 'github';
        }
        if (!user.name && (profile.displayName || profile.username)) {
          user.name = profile.displayName || profile.username;
        }
        if (email && user.email !== email) {
          user.email = email;
        }
        await user.save();
      }

      return done(null, user);
    } catch (err) {
      return done(err, null);
    }
  }));
} else {
  console.warn('GitHub OAuth environment variables are not fully set. OAuth routes will be unavailable.');
}

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('MongoDB connected'))
.catch(err => console.log(err));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.get('/swagger.json', (req, res) => {
  res.json(swaggerDocument);
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/transactions', authMiddleware, require('./routes/transactions'));
app.use('/api/budgets', authMiddleware, require('./routes/budgets'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));