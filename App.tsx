import { Button, Host, Text as ComposeText } from "@expo/ui/jetpack-compose";
import {
  createNavigationContainerRef,
  NavigationContainer,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";
import { Linking, Text, View } from "react-native";

// compose:        Compose button in the header, title changes while the screen is open
// compose-static: the same button, the header never changes
// plain:          React Native text in the header, title changes
type Variant = "compose" | "compose-static" | "plain";

type Routes = { Home: undefined; Details: { variant: Variant } };
const Stack = createNativeStackNavigator<Routes>();
const navigation = createNavigationContainerRef<Routes>();
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const ROUNDS = 20;

const ComposeButton = () => (
  <Host matchContents>
    <Button onClick={() => {}}>
      <ComposeText>Save</ComposeText>
    </Button>
  </Host>
);

function Home() {
  const [status, setStatus] = useState("idle");
  useEffect(() => {
    const run = async (url?: string | null) => {
      const variant = url?.split("://")[1] as Variant | undefined;
      if (!variant) return;
      for (let round = 1; round <= ROUNDS; round++) {
        setStatus(`${variant}: ${round}/${ROUNDS}`);
        navigation.navigate("Details", { variant });
        await wait(700);
        if (variant !== "compose-static") {
          setTitle?.("Changed");
        }
        await wait(400);
        navigation.goBack();
        await wait(700);
      }
      setStatus(`${variant}: done`);
      console.log(`REPRO done ${variant}`);
    };
    Linking.getInitialURL().then(run);
  }, []);
  return (
    <View style={{ padding: 24 }}>
      <Text>{status}</Text>
    </View>
  );
}

let setTitle: ((title: string) => void) | undefined;

function Details() {
  return (
    <View>
      <Text>Details</Text>
    </View>
  );
}

export default function App() {
  const [title, set] = useState("Details");
  setTitle = set;
  return (
    <NavigationContainer
      ref={navigation}
      onStateChange={(state) => {
        if (state?.index === 0) set("Details");
      }}
    >
      <Stack.Navigator>
        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen
          name="Details"
          component={Details}
          options={({ route }) => ({
            title,
            headerRight: () =>
              route.params.variant === "plain" ? (
                <Text>Save</Text>
              ) : (
                <ComposeButton />
              ),
          })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
