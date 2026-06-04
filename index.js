const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const passport = require('passport');
const helmet = require('helmet');
const multer = require('multer');
const bcrypt = require('bcrypt');
const Contact = require('./models/Contact');
const Booking = require('./models/Booking');
const User = require('./models/User');
const Review = require('./models/Review');
const Subscription = require('./models/Subscription');

const app = express();
const PORT = process.env.PORT || 3001;

// ─── MONGODB CONNECTION ─────────────────────────────────────────────
mongoose.connect('mongodb://localhost:27017/stellar-contact', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));


// ─── VIEW ENGINE & MIDDLEWARE ───────────────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(passport.initialize());

const basePath = '/images';

// ─── LOGGER ─────────────────────────────────────────────────────────
app.use((req, res, next) => {
  console.log(`🔥 Request: ${req.method} ${req.url}`);
  next();
});
//_________________________________________________UPloads__________

const fs = require('fs');

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, 'public/uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}


//______________MULTER___________________________________
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/uploads'); // Ensure this folder exists
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const upload = multer({ storage: storage });


// ─── ROUTES ─────────────────────────────────────────────────────────

// Home and Basic Pages
app.get(['/', '/home'], (req, res) => {
  res.render('home', { basePath });
});
app.post('/subscribe', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).send('Email is required.');

  try {
    // Save email to MongoDB
    const subscription = new Subscription({ email });
    await subscription.save();
    res.redirect('/'); // or render a thank-you page
  } catch (err) {
    if (err.code === 11000) {
      res.status(400).send('Email already subscribed.');
    } else {
      res.status(500).send('An error occurred.');
    }
  }
});


app.get('/wishlist', (req, res) => {
  res.render('wishlist', { basePath });
});
app.get('/discount', (req, res) => {
  res.render('discount', { basePath });
});
app.get('/portfolio', (req, res) => {
  res.render('portfolio', { title: 'Portfolio', basePath });
});
app.get('/privacy-policy', (req, res) => {
  res.render('privacy-policy', { basePath });
});
app.get('/terms', (req, res) => {
  res.render('terms', { basePath });
});
app.get('/accessibility', (req, res) => {
  res.render('accessibility', { basePath });
});

// ─── CUSTOMER REVIEWS ──────────────────────────────────────────────
app.get('/customer-reviews', async (req, res) => {
  try {
    const reviews = await Review.find();
    const reviewMessage = req.query.thanks ? 'Thank you for your review!' : null;
    res.render('customer-reviews', { reviews, reviewMessage }); // ✅ Send reviewMessage
  } catch (error) {
    console.error("Error fetching reviews:", error);
    res.render('customer-reviews', { reviews: [], reviewMessage: null });
  }
});

app.get('/submit-review', (req, res) => {
  res.render('submit-review');
});

app.post('/submit-review', upload.single('photo'), async (req, res) => {
  try {
    const { name, rating, comment } = req.body;
    const photo = req.file ? `/uploads/${req.file.filename}` : null;

    const newReview = new Review({
      name,
      rating,
      comment,
      photo
    });

    await newReview.save();
    res.redirect('/customer-reviews?thanks=1');

  } catch (error) {
    console.error('Error submitting review:', error);
    res.status(500).send('Server error while submitting review.');
  }
});


// ─── HOTEL BOOKING ROUTES ──────────────────────────────────────────

const renderConfirmation = (booking, hotelName) => `
  <div style="
    background-color: #f4f6f9;
    padding: 20px;
    max-width: 600px;
    margin: 30px auto;
    border-radius: 10px;
    text-align: center;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  ">
    <h2>Booking Successful!</h2>
    <p>Thank you for booking with ${hotelName}.</p>
    <p>Your booking details:</p>
    <ul>
      <li><strong>Name:</strong> ${booking.name}</li>
      <li><strong>Email:</strong> ${booking.email}</li>
      <li><strong>Check-in:</strong> ${booking.checkin}</li>
      <li><strong>Check-out:</strong> ${booking.checkout}</li>
      ${booking.members ? `<li><strong>Members:</strong> ${booking.members}</li>` : ''}
      <li><strong>Room Type:</strong> ${booking.roomType}</li>
      <li><strong>Special Requests:</strong> ${booking.specialRequests || 'None'}</li>
    </ul>
  </div>
`;

app.get('/stellarlodge', (req, res) => {
  res.render('stellarlodge');
});

app.post('/book-stellarlodge', async (req, res) => {
  const data = { ...req.body, hotelName: 'Stellar Stay Mountain Lodge' };
  try {
    await new Booking(data).save();
    res.send(renderConfirmation(data, data.hotelName));
  } catch (err) {
    console.error('Error saving booking:', err);
    res.send('Error occurred while processing your booking. Please try again later.');
  }
});

app.get('/stellarbeach', (req, res) => {
  res.render('stellarbeach', { basePath });
});

app.post('/book-stellarbeach', async (req, res) => {
  const data = { ...req.body, hotelName: 'Stellar Beach Resort' };
  try {
    await new Booking(data).save();
    res.send(renderConfirmation(data, data.hotelName));
  } catch (err) {
    console.error('Error saving booking:', err);
    res.send('Error occurred while processing your booking. Please try again later.');
  }
});

app.get('/stellarheritage', (req, res) => {
  res.render('stellarheritage', { basePath });
});

app.post('/book-stellarheritage', async (req, res) => {
  const data = { ...req.body, hotelName: 'Stellar Stay Heritage Hotel' };
  try {
    await new Booking(data).save();
    res.send(renderConfirmation(data, data.hotelName));
  } catch (err) {
    console.error('Error saving booking:', err);
    res.send('Error occurred while processing your booking. Please try again later.');
  }
});

// ─── CONTACT FORM ──────────────────────────────────────────────────
app.get('/contact-us', (req, res) => {
  res.render('contact-us', { basePath, message: null, error: null });
});

app.post('/contactus', async (req, res) => {
  const { name, email, message } = req.body;

  try {
    const contact = new Contact({ name, email, message });
    await contact.save();

    res.render('contact-us', {
      basePath,
      message: 'Thank you! Your message has been received.',
      error: null
    });
  } catch (err) {
    console.error('Error saving contact form:', err);
    res.status(500).render('contact-us', {
      basePath,
      message: null,
      error: 'There was a problem submitting your message. Please try again later.'
    });
  }
});


// ─── BLOG ──────────────────────────────────────────────────────────
app.get('/blog', (req, res) => {
  res.render('blog', {
    heroImage: 'banner.jpg',
    travelTipImage: 'bag.jpg',
    travelTipsContent: '...travel tips content...',
    topDestinations: [
      { image: 'beach.jpg', alt: 'Destination 1', description: 'Breathtaking views...' },
      { image: 'mountain.jpg', alt: 'Destination 2', description: 'Prepare a visit early...' },
    ]
  });
});

// ─── FACEBOOK PAGE ────────────────────────────────────────────
app.get('/facebook', (req, res) => {
  const posts = [
    {
      image: 'garden.jpg',
      name: 'Stellar Stay Garden Hotel',
      time: 'Just Now',
      content: 'Check out our latest hotel opening in Downtown. Book now for exclusive deals!'
    },
    {
      image: 'beach.jpg',
      name: 'Stellar Stay Beach Resort',
      time: '1 Hour Ago',
      content: 'Our guests are enjoying a luxurious stay at our latest resort. Book your next vacation with us!'
    }
  ];
  res.render('facebook', {
    pageTitle: 'Stellar Stay Hotels',
    hotelName: 'Stellar Stay Hotels',
    basePath,
    posts,
    currentYear: new Date().getFullYear()
  });
});

// ─── AUTH ──────────────────────────────────────────────────────────
app.get('/login', (req, res) => {
  res.render('login', { basePath, errors: [] }); ; // Ensure 'errors' is always defined
});


app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const errors = [];

  try {
    const user = await User.findOne({ username });

    if (!user) {
      errors.push('Username does not exist. Please sign up first.');
      return res.status(400).render('login', { errors });
    }

    const isPasswordValid = await user.comparePassword(password); // <-- USE this

    if (!isPasswordValid) {
      errors.push('Incorrect password. Please try again.');
      return res.status(400).render('login', { errors });
    }

    // Mark user as existing
    if (user.status !== 'existing') {
      user.status = 'existing';
      await user.save();
    }

    req.session.userId = user._id;
    res.redirect('/home');
  } catch (err) {
    console.error('Error during login:', err);
    errors.push('An error occurred during login. Please try again later.');
    res.status(500).render('login', { errors });
  }
});


app.get('/signup', (req, res) => {
    res.render('signup', { errors: [] }); // always define 'errors'
});

app.post('/signup', async (req, res) => {
  const { username, email, password, confirmPassword } = req.body;
  const errors = [];

  if (password !== confirmPassword) {
    errors.push('Passwords do not match.');
  }

  try {
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      errors.push('Email already exists. Please use a different email.');
    }

    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      errors.push('Username already exists. Please try another username.');
    }

    if (errors.length > 0) {
      return res.status(400).render('signup', { basePath, errors });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      username,
      email,
      password: hashedPassword,
      status: 'new'
    });

    await newUser.save();
    res.redirect('/home');
  } catch (error) {
    console.error('Error during sign-up process:', error);
    res.status(500).render('signup', {
      basePath,
      errors: ['An unexpected error occurred. Please try again later.']
    });
  }
});

// ─── ERROR HANDLING ────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('error', {
    basePath,
    errorMessage: 'An unexpected error occurred. Please try again later.'
  });
});

// ─── SERVER START ──────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`Stellar Stay Hotels server running at http://localhost:${PORT}`);
});
