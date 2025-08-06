import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Card, useTheme, Avatar, Button } from 'react-native-paper';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';

const HomeScreen = ({ navigation }) => {
  const theme = useTheme();
  const { user } = useAuth();

  const quickActions = [
    {
      title: 'Browse Items',
      icon: 'inventory',
      color: theme.colors.community,
      onPress: () => navigation.navigate('Items'),
    },
    {
      title: 'My Requests',
      icon: 'swap-horiz',
      color: theme.colors.sharing,
      onPress: () => navigation.navigate('Requests'),
    },
    {
      title: 'Add Item',
      icon: 'add-circle',
      color: theme.colors.primary,
      onPress: () => navigation.navigate('Items', { screen: 'CreateItem' }),
    },
    {
      title: 'Profile',
      icon: 'person',
      color: theme.colors.info,
      onPress: () => navigation.navigate('Profile'),
    },
  ];

  const stats = [
    {
      title: 'Items Shared',
      value: '12',
      icon: 'inventory',
      color: theme.colors.community,
    },
    {
      title: 'Time Credits',
      value: user?.timeCredits?.toString() || '0',
      icon: 'schedule',
      color: theme.colors.timebank,
    },
    {
      title: 'Active Requests',
      value: '3',
      icon: 'swap-horiz',
      color: theme.colors.sharing,
    },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Welcome Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.primary }]}>
        <View style={styles.welcomeSection}>
          <Avatar.Text 
            size={50} 
            label={user?.firstName?.charAt(0) + user?.lastName?.charAt(0)} 
            style={{ backgroundColor: theme.colors.surface }}
            color={theme.colors.primary}
          />
          <View style={styles.welcomeText}>
            <Text style={[styles.welcomeTitle, { color: theme.colors.surface }]}>
              Welcome back, {user?.firstName}!
            </Text>
            <Text style={[styles.welcomeSubtitle, { color: theme.colors.primaryLight }]}>
              {user?.buildingId?.name || 'Your Building'}
            </Text>
          </View>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Quick Actions
        </Text>
        <View style={styles.quickActions}>
          {quickActions.map((action, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.actionCard, { backgroundColor: theme.colors.surface }]}
              onPress={action.onPress}
            >
              <MaterialIcons
                name={action.icon}
                size={32}
                color={action.color}
                style={styles.actionIcon}
              />
              <Text style={[styles.actionTitle, { color: theme.colors.text }]}>
                {action.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Stats */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Your Stats
        </Text>
        <View style={styles.stats}>
          {stats.map((stat, index) => (
            <Card key={index} style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
              <Card.Content style={styles.statContent}>
                <MaterialIcons
                  name={stat.icon}
                  size={24}
                  color={stat.color}
                  style={styles.statIcon}
                />
                <View style={styles.statText}>
                  <Text style={[styles.statValue, { color: theme.colors.text }]}>
                    {stat.value}
                  </Text>
                  <Text style={[styles.statTitle, { color: theme.colors.textSecondary }]}>
                    {stat.title}
                  </Text>
                </View>
              </Card.Content>
            </Card>
          ))}
        </View>
      </View>

      {/* Recent Activity */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Recent Activity
        </Text>
        <Card style={[styles.activityCard, { backgroundColor: theme.colors.surface }]}>
          <Card.Content>
            <View style={styles.activityItem}>
              <MaterialCommunityIcons
                name="handshake"
                size={20}
                color={theme.colors.success}
              />
              <Text style={[styles.activityText, { color: theme.colors.text }]}>
                You borrowed a drill from John (Apt 302)
              </Text>
            </View>
            <View style={styles.activityItem}>
              <MaterialIcons
                name="schedule"
                size={20}
                color={theme.colors.warning}
              />
              <Text style={[styles.activityText, { color: theme.colors.text }]}>
                Return due in 2 days
              </Text>
            </View>
            <View style={styles.activityItem}>
              <MaterialIcons
                name="star"
                size={20}
                color={theme.colors.accent}
              />
              <Text style={[styles.activityText, { color: theme.colors.text }]}>
                You earned 1 time credit for helping with plumbing
              </Text>
            </View>
          </Card.Content>
        </Card>
      </View>

      {/* Community Tips */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Community Tips
        </Text>
        <Card style={[styles.tipCard, { backgroundColor: theme.colors.surface }]}>
          <Card.Content>
            <Text style={[styles.tipTitle, { color: theme.colors.text }]}>
              💡 Building a Stronger Community
            </Text>
            <Text style={[styles.tipText, { color: theme.colors.textSecondary }]}>
              Share items you don't use often, offer your skills to neighbors, and participate in building events. Every small interaction helps build a stronger, more connected community!
            </Text>
          </Card.Content>
        </Card>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 40,
  },
  welcomeSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  welcomeText: {
    marginLeft: 16,
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  welcomeSubtitle: {
    fontSize: 14,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    width: '48%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    elevation: 2,
  },
  actionIcon: {
    marginBottom: 8,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    marginHorizontal: 4,
    elevation: 2,
  },
  statContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  statIcon: {
    marginRight: 8,
  },
  statText: {
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  statTitle: {
    fontSize: 12,
  },
  activityCard: {
    elevation: 2,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  activityText: {
    marginLeft: 12,
    flex: 1,
    fontSize: 14,
  },
  tipCard: {
    elevation: 2,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  tipText: {
    fontSize: 14,
    lineHeight: 20,
  },
});

export default HomeScreen; 