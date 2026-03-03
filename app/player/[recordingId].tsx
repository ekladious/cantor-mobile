import { View, Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

export default function PlayerScreen() {
  const { recordingId } = useLocalSearchParams<{ recordingId: string }>();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text>Player {recordingId} — coming soon</Text>
    </View>
  );
}
