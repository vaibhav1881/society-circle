import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Dimensions,
  ScrollView,
} from 'react-native';
import { Button, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

const WelcomeScreen = ({ navigation }) => {
  const theme = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Logo and Title */}
        <View style={styles.header}>
          <View style={[styles.logoContainer, { backgroundColor: theme.colors.primary }]}>
            <Text style={[styles.logo, { color: theme.colors.surface }]}>SC</Text>
          </View>
          <Text style={[styles.title, { color: theme.colors.text }]}>
            Society Circle
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Your Hyperlocal Sharing Hub
          </Text>
        </View>

        {/* Features */}
        <View style={styles.features}>
          <View style={styles.featureItem}>
            <Text style={[styles.featureIcon, { color: theme.colors.community }]}>🛠️</Text>
            <Text style={[styles.featureTitle, { color: theme.colors.text }]}>
              Share & Borrow Items
            </Text>
            <Text style={[styles.featureDescription, { color: theme.colors.textSecondary }]}>
              Lend tools, books, and more to your neighbors
            </Text>
          </View>

          <View style={styles.featureItem}>
            <Text style={[styles.featureIcon, { color: theme.colors.skills }]}>💡</Text>
            <Text style={[styles.featureTitle, { color: theme.colors.text }]}>
              Skill Exchange
            </Text>
            <Text style={[styles.featureDescription, { color: theme.colors.textSecondary }]}>
              Offer and request skills with time credits
            </Text>
          </View>

          <View style={styles.featureItem}>
            <Text style={[styles.featureIcon, { color: theme.colors.safety }]}>🛡️</Text>
            <Text style={[styles.featureTitle, { color: theme.colors.text }]}>
              Community Safety
            </Text>
            <Text style={[styles.featureDescription, { color: theme.colors.textSecondary }]}>
              Stay connected and informed about your building
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <Button
            mode="contained"
            onPress={() => navigation.navigate('Login')}
            style={[styles.button, { backgroundColor: theme.colors.primary }]}
            labelStyle={styles.buttonLabel}
          >
            Sign In
          </Button>
          
          <Button
            mode="outlined"
            onPress={() => navigation.navigate('Signup')}
            style={[styles.button, styles.outlinedButton, { borderColor: theme.colors.primary }]}
            labelStyle={[styles.buttonLabel, { color: theme.colors.primary }]}
          >
            Create Account
          </Button>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.colors.textSecondary }]}>
            Join your building's community today!
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  header: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 60,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  logo: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
  features: {
    marginBottom: 60,
  },
  featureItem: {
    alignItems: 'center',
    marginBottom: 40,
  },
  featureIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  featureDescription: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  actions: {
    marginBottom: 40,
  },
  button: {
    marginBottom: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  outlinedButton: {
    borderWidth: 2,
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: '600',
    paddingVertical: 4,
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    textAlign: 'center',
  },
});

export default WelcomeScreen; 