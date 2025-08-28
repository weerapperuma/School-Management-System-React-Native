# School Management React Native App

A comprehensive mobile application for school management built with React Native and Expo. This app provides a modern, user-friendly interface for managing school-related activities and information.

## 🚀 Features

- **Authentication System**: Secure login and registration functionality
- **Navigation**: Intuitive navigation with React Navigation
- **State Management**: Redux Toolkit for efficient state management
- **API Integration**: Axios for HTTP requests and API communication
- **Cross-Platform**: Works on both iOS and Android
- **TypeScript**: Full TypeScript support for better development experience

## 📱 Screens

- **Login Screen**: User authentication with email and password
- **Register Screen**: New user registration
- **Home Screen**: Main dashboard with welcome message
- **Courses Screen**: Course management and viewing

## 🛠️ Tech Stack

- **React Native**: Cross-platform mobile development
- **Expo**: Development platform and tools
- **TypeScript**: Type-safe JavaScript
- **Redux Toolkit**: State management
- **React Navigation**: Navigation between screens
- **Axios**: HTTP client for API calls
- **AsyncStorage**: Local data persistence

## 📋 Prerequisites

Before running this project, make sure you have the following installed:

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **Expo CLI** (`npm install -g @expo/cli`)
- **React Native development environment** (for Android/iOS development)

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd school-management-reactnative
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Start the development server**
   ```bash
   npm start
   # or
   yarn start
   ```

## 📱 Running the App

### Using Expo Go (Recommended for development)

1. Install the **Expo Go** app on your mobile device
2. Run `npm start` in the project directory
3. Scan the QR code with Expo Go app

### Running on Android

```bash
npm run android
```

### Running on iOS

```bash
npm run ios
```

### Running on Web

```bash
npm run web
```

## 📁 Project Structure

```
school-management-reactnative/
├── src/
│   ├── api/                 # API configuration and endpoints
│   │   ├── client.ts        # Axios client configuration
│   │   └── endpoint.ts      # API endpoints
│   ├── components/          # Reusable UI components
│   │   ├── Button.tsx       # Custom button component
│   │   ├── Card.tsx         # Card component
│   │   └── Input.tsx        # Input field component
│   ├── constants/           # App constants
│   │   ├── Colors.ts        # Color definitions
│   │   └── Strings.ts       # String constants
│   ├── navigation/          # Navigation configuration
│   │   ├── AppNavigator.tsx # Main navigation setup
│   │   ├── AuthStack.tsx    # Authentication navigation
│   │   └── MainTab.tsx      # Main tab navigation
│   ├── redux/               # Redux state management
│   │   ├── slices/          # Redux slices
│   │   │   ├── authSlice.ts # Authentication state
│   │   │   └── types.ts     # TypeScript types
│   │   └── store.ts         # Redux store configuration
│   ├── screens/             # App screens
│   │   ├── auth/            # Authentication screens
│   │   │   ├── LoginScreen.tsx
│   │   │   └── RegisterScreen.tsx
│   │   ├── courses/         # Course-related screens
│   │   │   └── CoursesScreen.tsx
│   │   └── home/            # Home screen
│   │       └── HomeScreen.tsx
│   ├── types/               # TypeScript type definitions
│   │   └── User.ts          # User type definitions
│   └── utils/               # Utility functions
│       └── Helpers.ts       # Helper functions
├── assets/                  # Static assets (images, icons)
├── App.tsx                  # Main app component
├── index.ts                 # App entry point
└── package.json             # Dependencies and scripts
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory for environment-specific configurations:

```env
API_BASE_URL=your_api_base_url
API_KEY=your_api_key
```

### API Configuration

Update the API configuration in `src/api/client.ts` to point to your backend server.

## 📦 Available Scripts

- `npm start` - Start the Expo development server
- `npm run android` - Run on Android device/emulator
- `npm run ios` - Run on iOS device/simulator
- `npm run web` - Run in web browser

## 🔐 Authentication

The app includes a complete authentication system with:

- Login functionality
- Registration capability
- Token-based authentication
- Secure storage using AsyncStorage

## 🎨 UI Components

The app includes reusable UI components:

- **Button**: Customizable button component
- **Input**: Form input field with validation
- **Card**: Container component for content

## 📊 State Management

Redux Toolkit is used for state management with the following slices:

- **Auth Slice**: Manages authentication state
- **User Slice**: Handles user data

## 🚀 Deployment

### Building for Production

1. **Configure app.json** with your app details
2. **Build the app**:
   ```bash
   expo build:android  # For Android
   expo build:ios      # For iOS
   ```

### Publishing to App Stores

1. Follow Expo's publishing guide
2. Submit to Google Play Store and Apple App Store

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [Expo documentation](https://docs.expo.dev/)
2. Review React Native documentation
3. Open an issue in this repository

## 🔄 Updates

Stay updated with the latest changes by:

- Following the repository
- Checking the releases page
- Reading the changelog

---

**Built with ❤️ using React Native and Expo**
