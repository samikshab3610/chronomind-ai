
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { getMemories, createMemory } from '../services/api';

const categories = ['Learning', 'Work', 'Personal', 'Projects'];

export default function MemoriesScreen() {
  const router = useRouter();

  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Learning');
  const [memories, setMemories] = useState([]);
  const [tags, setTags] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Load memories from backend when screen opens
  useEffect(() => {
    loadMemories();
  }, []);

  const loadMemories = async () => {
    setLoading(true);

    try {
      const data = await getMemories();
      setMemories(data.items || []);
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  // Save memory to backend
  const saveMemory = async () => {
    if (!content.trim()) {
      Alert.alert('Missing memory', 'Please enter your memory first.');
      return;
    }

    setSaving(true);

    const newMemory = {
      content: content.trim(),
      memory_date: new Date().toISOString().slice(0, 10),
      category: category,
      tags: tags.split(',').map(tag => tag.trim()).filter(Boolean),
    };

    try {
      await createMemory(newMemory);

      setContent('');
      setTags('');

      Alert.alert('Success', 'Your memory has been saved.');

      // Refresh saved memories from backend
      await loadMemories();

    } catch (error) {
      Alert.alert('Save Failed', error.message);
    } finally {
      setSaving(false);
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

        <Text style={styles.heading}>Smart Memory</Text>
        <Text style={styles.subtitle}>
          Capture and organize your important memories.
        </Text>

        <View style={styles.formCard}>
          <Text style={styles.label}>Memory Content</Text>

          <TextInput
            style={styles.input}
            placeholder="Write your memory here..."
            placeholderTextColor="#77839B"
            multiline
            value={content}
            onChangeText={setContent}
          />

          <Text style={styles.label}>Category</Text>

          <View style={styles.categoryContainer}>
            {categories.map(item => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.categoryButton,
                  category === item && styles.selectedCategory,
                ]}
                onPress={() => setCategory(item)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    category === item && styles.selectedCategoryText,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Tags</Text>

          <TextInput
            style={styles.tagInput}
            placeholder="Enter tags separated by commas"
            placeholderTextColor="#77839B"
            value={tags}
            onChangeText={setTags}
          />

          <Text style={styles.dateText}>
            Date: {new Date().toISOString().slice(0, 10)}
          </Text>

          <TouchableOpacity
            style={styles.saveButton}
            onPress={saveMemory}
            disabled={saving}
          >
            <Text style={styles.saveButtonText}>
              {saving ? 'Saving...' : 'Save Memory'}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Saved Memories</Text>

        {loading ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Loading memories...</Text>
          </View>
        ) : memories.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              No memories saved yet.
            </Text>
            <Text style={styles.emptySubtext}>
              Your saved memories will appear here.
            </Text>
          </View>
        ) : (
          memories.map(item => (
            <View key={item.id} style={styles.memoryCard}>
              <Text style={styles.memoryCategory}>
                {item.category || 'General'}
              </Text>

              <Text style={styles.memoryContent}>
                {item.content}
              </Text>

              {item.tags?.length > 0 && (
                <Text style={styles.memoryTags}>
                  Tags: {item.tags.join(', ')}
                </Text>
              )}

              <Text style={styles.memoryDate}>
                {item.memory_date || item.created_at?.slice(0, 10) || ''}
              </Text>
            </View>
          ))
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
  formCard: {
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
    marginTop: 8,
  },
  input: {
    minHeight: 120,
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
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 18,
  },
  categoryButton: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 10,
    backgroundColor: '#0A1428',
    borderWidth: 1,
    borderColor: '#2B4267',
  },
  selectedCategory: {
    backgroundColor: '#174A83',
    borderColor: '#38A5FF',
  },
  categoryText: {
    color: '#A9B8D0',
    fontSize: 13,
  },
  selectedCategoryText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  dateText: {
    color: '#8998B3',
    fontSize: 13,
    marginBottom: 18,
  },
  saveButton: {
    backgroundColor: '#1677E8',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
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
    padding: 25,
    borderRadius: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#233858',
  },
  emptyText: {
    color: '#DCE8FF',
    fontSize: 15,
    fontWeight: '600',
  },
  emptySubtext: {
    color: '#8998B3',
    fontSize: 12,
    marginTop: 8,
  },
  memoryCard: {
    backgroundColor: '#111D33',
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#233858',
  },
  memoryCategory: {
    color: '#42B7FF',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  memoryContent: {
    color: '#FFFFFF',
    fontSize: 15,
    lineHeight: 22,
  },
  memoryDate: {
    color: '#8998B3',
    fontSize: 11,
    marginTop: 12,
  },
  tagInput: {
    backgroundColor: '#0A1428',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2B4267',
    padding: 14,
    color: '#FFFFFF',
    fontSize: 14,
    marginBottom: 18,
  },
  memoryTags: {
    color: '#42B7FF',
    fontSize: 12,
    marginTop: 10,
  },
});
