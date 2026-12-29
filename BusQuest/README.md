# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Reset BusQuest for testing

Stop the current Expo server, then run `npm run reset-app` from the BusQuest folder. Open the new QR code on your phone. The reset screen appears before the map starts.

- **Clear saved routes** removes the in-memory routes, the saved file and its update time. The next visit to **Bus routes** needs a connection to the backend.
- **Open app settings** lets you change Location to **Ask every time** on Android or **Ask Next Time** on iOS, where available. The operating system controls whether the prompt appears. Expo Go permissions can be shared across projects.
- **Start BusQuest** continues to the map and its usual location request. Reload to return to the reset screen. Stop this server and start Expo normally to leave reset mode.

For Expo Go on one authorized Android device, `npm run reset-app -- --android` also revokes Expo Go's precise and approximate location permissions and clears its remembered denials through ADB before starting Expo. This affects location access for all projects in Expo Go. It does not clear their data. Use the screen to clear BusQuest routes.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
