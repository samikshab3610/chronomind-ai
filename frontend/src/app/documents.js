
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';

export default function DocumentsScreen() {
  const router = useRouter();
  const [documents, setDocuments] = useState([]);

  const selectDocument = async () => {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain',
      ],
      copyToCacheDirectory: true,
      multiple: false,
    });

    if (result.canceled) {
      return;
    }

    const file = result.assets[0];

    setDocuments([
      {
        name: file.name,
        status: 'Selected - Waiting for upload',
        uri: file.uri,
      },
    ]);
  } catch (error) {
    console.log('Document selection error:', error);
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

        <Text style={styles.heading}>Documents</Text>
        <Text style={styles.subtitle}>
          Upload and manage your important documents in one place.
        </Text>

        <View style={styles.uploadCard}>
          <View style={styles.uploadIcon}>
            <Text style={styles.uploadSymbol}>+</Text>
          </View>

          <Text style={styles.uploadTitle}>Upload a Document</Text>
          <Text style={styles.uploadDescription}>
            Select a PDF, DOCX or TXT file to add it to ChronoMind AI.
          </Text>

          <TouchableOpacity
            style={styles.uploadButton}
            onPress={selectDocument}
          >
            <Text style={styles.uploadButtonText}>Choose Document</Text>
          </TouchableOpacity>

          <Text style={styles.fileNote}>
            Supported formats: PDF, DOCX and TXT
          </Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>My Documents</Text>
          <Text style={styles.count}>{documents.length} files</Text>
        </View>

        {documents.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No documents yet</Text>
            <Text style={styles.emptyText}>
              Your uploaded documents will appear here.
            </Text>
          </View>
        ) : (
          documents.map((document, index) => (
            <View key={index} style={styles.documentCard}>
              <Text style={styles.documentName}>{document.name}</Text>
              <Text style={styles.documentStatus}>{document.status}</Text>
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
  uploadCard: {
    backgroundColor: '#111D33',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#263B5B',
  },
  uploadIcon: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: '#1B3B65',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  uploadSymbol: {
    color: '#55B8FF',
    fontSize: 34,
    fontWeight: '300',
  },
  uploadTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  uploadDescription: {
    color: '#9AA8C0',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 22,
  },
  uploadButton: {
    backgroundColor: '#398BFF',
    paddingVertical: 15,
    paddingHorizontal: 28,
    borderRadius: 13,
    width: '100%',
    alignItems: 'center',
  },
  uploadButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  fileNote: {
    color: '#77839B',
    fontSize: 12,
    marginTop: 15,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 15,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
  },
  count: {
    color: '#55B8FF',
    fontSize: 13,
  },
  emptyCard: {
    backgroundColor: '#111D33',
    borderRadius: 16,
    padding: 25,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#263B5B',
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptyText: {
    color: '#9AA8C0',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 21,
  },
  documentCard: {
    backgroundColor: '#111D33',
    borderRadius: 14,
    padding: 17,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#263B5B',
  },
  documentName: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  documentStatus: {
    color: '#55D6D0',
    fontSize: 12,
    marginTop: 7,
  },
});
