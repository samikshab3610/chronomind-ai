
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
import { searchMemories } from '../services/api';

export default function SearchScreen() {
  const router = useRouter();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const searchMemoriesHandler = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    setSearched(false);
    setResults([]);

    try {
      const data = await searchMemories(query.trim(), 5);
      setResults(data.results || []);
      setSearched(true);
    } catch (err) {
      setError(err.message || 'Unable to connect to backend.');
    } finally {
      setLoading(false);
    }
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
            onPress={searchMemoriesHandler}
            disabled={loading}
          >
            <Text style={styles.searchButtonText}>
              {loading ? 'Searching...' : 'Search Memories'}
            </Text>
          </TouchableOpacity>
        </View>

        {loading && (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              Searching your memories...
            </Text>
          </View>
        )}

        {!!error && (
          <View style={styles.emptyCard}>
            <Text style={styles.errorText}>Search Failed</Text>
            <Text style={styles.emptyText}>{error}</Text>
          </View>
        )}

        {searched && (
          <View>
            <Text style={styles.sectionTitle}>Search Results</Text>

            {results.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>
                  No relevant memories found
                </Text>
                <Text style={styles.emptyText}>
                  Try a different search question.
                </Text>
              </View>
            ) : (
              results.map((item, index) => (
                <View key={`${item.source_type}-${item.id}-${index}`} style={styles.resultCard}>
                  <Text style={styles.resultCategory}>
                    {item.source_type === 'document'
                      ? item.document_name || 'Document'
                      : item.category || 'Saved Memory'}
                  </Text>

                  <Text style={styles.resultContent}>
                    {item.content}
                  </Text>

                  <Text style={styles.resultScore}>
                    Similarity Score: {item.score}
                  </Text>

                  {!!item.memory_date && (
                    <Text style={styles.resultDate}>
                      Date: {item.memory_date}
                    </Text>
                  )}
                </View>
              ))
            )}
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
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 30,
    marginBottom: 15,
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
  },
  errorText: {
    color: '#FF7777',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  resultCard: {
    backgroundColor: '#111D33',
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#233858',
  },
  resultCategory: {
    color: '#42B7FF',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  resultContent: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 22,
  },
  resultScore: {
    color: '#A9C7FF',
    fontSize: 12,
    marginTop: 12,
  },
  resultDate: {
    color: '#8998B3',
    fontSize: 11,
    marginTop: 8,
  },
});
