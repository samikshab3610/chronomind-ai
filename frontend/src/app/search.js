
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';

export default function SearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState(false);

  const searchMemories = () => {
    if (!query.trim()) return;

    setSearched(true);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.replace('/')}
        >
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>

        <Text style={styles.heading}>Semantic Search</Text>

        <Text style={styles.subtitle}>
          Find memories using natural language.
        </Text>

        <View style={styles.searchCard}>
          <Text style={styles.label}>What are you looking for?</Text>

          <TextInput
            style={styles.input}
            placeholder="Example: What did I learn about Python?"
            placeholderTextColor="#77839B"
            multiline
            value={query}
            onChangeText={setQuery}
          />

          <TouchableOpacity
            style={styles.searchButton}
            onPress={searchMemories}
          >
            <Text style={styles.searchButtonText}>Search Memories</Text>
          </TouchableOpacity>
        </View>

        {searched && (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Search UI is ready</Text>
            <Text style={styles.emptyText}>
              Your search query is: {query}
            </Text>
            <Text style={styles.emptyText}>
              Connect the backend to retrieve semantically related memories.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#080F20',
    paddingHorizontal: 20,
    paddingTop: 55,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 10,
    backgroundColor: '#17243D',
    marginBottom: 25,
  },
  backText: {
    color: '#A9C7FF',
    fontSize: 14,
    fontWeight: '600',
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    color: '#8998B3',
    fontSize: 14,
    marginBottom: 25,
  },
  searchCard: {
    backgroundColor: '#111D33',
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#233858',
  },
  label: {
    color: '#DCE8FF',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 12,
  },
  input: {
    minHeight: 110,
    backgroundColor: '#0A1428',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2B4267',
    padding: 14,
    color: '#FFFFFF',
    textAlignVertical: 'top',
    fontSize: 14,
    marginBottom: 18,
  },
  searchButton: {
    backgroundColor: '#1677E8',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  searchButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  emptyCard: {
    backgroundColor: '#111D33',
    padding: 20,
    borderRadius: 15,
    marginTop: 25,
    borderWidth: 1,
    borderColor: '#233858',
  },
  emptyTitle: {
    color: '#42B7FF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  emptyText: {
    color: '#C4D1E8',
    fontSize: 13,
    lineHeight: 21,
    marginBottom: 8,
  },
});
