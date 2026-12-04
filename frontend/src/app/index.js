
import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';

const features = [
    {
        icon: '✦',
        title: 'Smart Memory',
        description: 'Capture your thoughts',
        color: '#398BFF',
    },
    {
        icon: '⌕',
        title: 'Semantic Search',
        description: 'Find memories easily',
        color: '#20C9D8',
    },
    {
        icon: '◈',
        title: 'Memory Reasoning',
        description: 'Connect your memories',
        color: '#A78BFA',
    },
    {
        icon: '▤',
        title: 'Documents',
        description: 'Upload your documents',
        color: '#F0A65B',
    },
];

export default function HomeScreen() {
    const router = useRouter();
    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <View>
                        <Text style={styles.brand}>CHRONOMIND <Text style={styles.ai}>AI</Text></Text>
                        <Text style={styles.subtitle}>YOUR PERSONAL MEMORY ASSISTANT</Text>
                    </View>

                    <View style={styles.profile}>
                        <Text style={styles.profileText}>V</Text>
                    </View>
                </View>

                <LinearGradient
                    colors={['#142B55', '#10203F', '#111A32']}
                    style={styles.hero}
                >
                    <Text style={styles.smallLabel}>YOUR INTELLIGENT COMPANION</Text>
                    <Text style={styles.greeting}>Hello! Welcome back </Text>
                    <Text style={styles.heroDescription}>
                        Your memories, connected and understood.
                        What would you like to explore today?
                    </Text>

                    <View style={styles.robot}>
                        <Text style={styles.robotFace}>🤖</Text>
                        <View style={styles.robotDot} />
                    </View>
                </LinearGradient>

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Explore Features</Text>
                    <Text style={styles.sectionHint}>YOUR MEMORY SPACE</Text>
                </View>

                <View style={styles.grid}>
                    {features.map((item, index) => (
                        <TouchableOpacity
                            key={index}
                            activeOpacity={0.8}
                            style={styles.featureCard}
                            onPress={() => {
                                if (item.title === 'Smart Memory') {
                                    router.push('/memories');
                                } else if (item.title === 'Semantic Search') {
                                    router.push('/search');
                                } else if (item.title === 'Memory Reasoning') {
                                    router.push('/reason');
                                } else if (item.title === 'Documents') {
                                    router.push('/documents');
                                }
                            }}
                        >
                            <View
                                style={[
                                    styles.featureIcon,
                                    { backgroundColor: `${item.color}20` },
                                ]}
                            >
                                <Text style={[styles.iconText, { color: item.color }]}>
                                    {item.icon}
                                </Text>
                            </View>

                            <Text style={styles.featureTitle}>{item.title}</Text>
                            <Text style={styles.featureDescription}>
                                {item.description}
                            </Text>
                            <Text style={styles.arrow}>↗</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Recent Memories</Text>
                    <Text style={styles.viewAll}>View all →</Text>
                </View>

                <View style={styles.emptyCard}>
                    <Text style={styles.emptyIcon}>✧</Text>
                    <Text style={styles.emptyTitle}>Your story starts here</Text>
                    <Text style={styles.emptyDescription}>
                        Save your first memory and let ChronoMind
                        help you remember what matters.
                    </Text>
                </View>

                <Text style={styles.footer}>
                    POWERED BY INTELLIGENT MEMORY
                </Text>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#080F20',
        paddingTop: 55,
    },
    header: {
        paddingHorizontal: 22,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 25,
    },
    brand: {
        color: '#FFFFFF',
        fontSize: 21,
        fontWeight: '800',
        letterSpacing: 1.5,
    },
    ai: {
        color: '#36BFFF',
    },
    subtitle: {
        color: '#8292B2',
        fontSize: 9,
        letterSpacing: 2,
        marginTop: 5,
    },
    profile: {
        width: 42,
        height: 42,
        borderRadius: 15,
        backgroundColor: '#17345D',
        borderWidth: 1,
        borderColor: '#398BFF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    profileText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: '700',
    },
    hero: {
        marginHorizontal: 20,
        padding: 22,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: '#244B7B',
        minHeight: 215,
    },
    smallLabel: {
        color: '#55C5FF',
        fontSize: 9,
        fontWeight: '700',
        letterSpacing: 1.5,
    },
    greeting: {
        color: '#FFFFFF',
        fontSize: 22,
        fontWeight: '800',
        marginTop: 15,
    },
    heroDescription: {
        color: '#B2C4E2',
        fontSize: 13,
        lineHeight: 21,
        marginTop: 10,
        maxWidth: '75%',
    },
    robot: {
        position: 'absolute',
        right: 15,
        bottom: 22,
        width: 75,
        height: 75,
        borderRadius: 25,
        backgroundColor: '#1A3C69',
        borderWidth: 1,
        borderColor: '#3B8DDB',
        alignItems: 'center',
        justifyContent: 'center',
    },
    robotFace: {
        fontSize: 38,
    },
    robotDot: {
        position: 'absolute',
        width: 9,
        height: 9,
        borderRadius: 5,
        backgroundColor: '#36E6C1',
        right: 4,
        top: 4,
    },
    sectionHeader: {
        marginHorizontal: 22,
        marginTop: 30,
        marginBottom: 15,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    sectionTitle: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: '700',
    },
    sectionHint: {
        color: '#7286A8',
        fontSize: 9,
        letterSpacing: 1,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 14,
        justifyContent: 'space-between',
    },
    featureCard: {
        width: '48%',
        minHeight: 150,
        backgroundColor: '#111D33',
        borderRadius: 19,
        borderWidth: 1,
        borderColor: '#233652',
        padding: 15,
        marginBottom: 12,
    },
    featureIcon: {
        width: 39,
        height: 39,
        borderRadius: 13,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 13,
    },
    iconText: {
        fontSize: 25,
        fontWeight: '700',
    },
    featureTitle: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700',
    },
    featureDescription: {
        color: '#91A2BF',
        fontSize: 10,
        marginTop: 6,
    },
    arrow: {
        position: 'absolute',
        right: 14,
        top: 14,
        color: '#8297B8',
        fontSize: 17,
    },
    viewAll: {
        color: '#48BFFF',
        fontSize: 12,
        fontWeight: '600',
    },
    emptyCard: {
        marginHorizontal: 20,
        padding: 23,
        borderRadius: 19,
        backgroundColor: '#111D33',
        borderWidth: 1,
        borderColor: '#233652',
        alignItems: 'center',
    },
    emptyIcon: {
        color: '#45BFFF',
        fontSize: 35,
    },
    emptyTitle: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '700',
        marginTop: 8,
    },
    emptyDescription: {
        color: '#91A2BF',
        fontSize: 12,
        lineHeight: 19,
        textAlign: 'center',
        marginTop: 8,
    },
    footer: {
        color: '#536681',
        fontSize: 9,
        letterSpacing: 2,
        textAlign: 'center',
        marginVertical: 28,
    },
});
