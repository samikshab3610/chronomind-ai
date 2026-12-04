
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

export default function ReasonScreen() {
  const router = useRouter();
  const [question, setQuestion] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const askQuestion = () => {
    if (!question.trim()) return;
    setSubmitted(true);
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

        <Text style={styles.heading}>Memory Reasoning</Text>
        <Text style={styles.subtitle}>
          Connect your memories and discover meaningful insights.
        </Text>

        <View style={styles.card}>
          <Text style={styles.label}>Ask your AI assistant</Text>

          <TextInput
            style={styles.input}
            placeholder="Example: What skills have I learned recently?"
            placeholderTextColor="#77839B"
            multiline
            value={question}
            onChangeText={setQuestion}
          />

          <TouchableOpacity
            style={styles.askButton}
            onPress={askQuestion}
          >
            <Text style={styles.askButtonText}>Ask Question</Text>
          </TouchableOpacity>
        </View>

        {submitted && (
          <View style={styles.answerCard}>
            <Text style={styles.answerTitle}>Your Question</Text>
            <Text style={styles.answerText}>{question}</Text>

            <View style={styles.divider} />

            <Text style={styles.answerTitle}>AI Answer</Text>
            <Text style={styles.answerText}>
              Your AI-generated answer will appear here once the backend
              reasoning API is connected.
            </Text>

            <Text style={styles.sourceTitle}>Source Memories</Text>
            <Text style={styles.sourceText}>
              Related memory references will appear here.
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
    paddingHorizontal: 22,
    paddingTop: 55,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#17243B',
    borderRadius: 12,
    marginBottom: 28,
  },
  backText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    color: '#9AA8C0',
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 28,
  },
  card: {
    backgroundColor: '#111D33',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#263B5B',
  },
  label: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 14,
  },
  input: {
    backgroundColor: '#0B1528',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#304461',
    color: '#FFFFFF',
    fontSize: 15,
    padding: 15,
    minHeight: 110,
    textAlignVertical: 'top',
  },
  askButton: {
    backgroundColor: '#398BFF',
    padding: 16,
    borderRadius: 13,
    alignItems: 'center',
    marginTop: 18,
  },
  askButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  answerCard: {
    backgroundColor: '#111D33',
    borderRadius: 20,
    padding: 20,
    marginTop: 22,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: '#263B5B',
  },
  answerTitle: {
    color: '#55B8FF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  answerText: {
    color: '#D5DEED',
    fontSize: 14,
    lineHeight: 23,
  },
  divider: {
    height: 1,
    backgroundColor: '#304461',
    marginVertical: 20,
  },
  sourceTitle: {
    color: '#55D6D0',
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 22,
    marginBottom: 10,
  },
  sourceText: {
    color: '#9AA8C0',
    fontSize: 14,
    lineHeight: 22,
  },
});
