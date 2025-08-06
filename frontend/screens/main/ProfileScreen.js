import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Card, useTheme, Button, Avatar, Divider, List, Switch } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { showMessage } from 'react-native-flash-message';

const ProfileScreen = ({ navigation }) => {
  const theme = useTheme();
  const { user, logout, isAdmin } = useAuth();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              showMessage({
                message: 'Logged out successfully',
                type: 'success',
              });
            } catch (error) {
              showMessage({
                message: 'Logout failed',
                type: 'danger',
              });
            }
          },
        },
      ]
    );
  };

  const profileStats = [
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
    {
      title: 'Member Since',
      value: 'Dec 2024',
      icon: 'calendar-today',
      color: theme.colors.primary,
    },
  ];

  const menuItems = [
    {
      title: 'Edit Profile',
      icon: 'edit',
      onPress: () => navigation.navigate('EditProfile'),
      showArrow: true,
    },
    {
      title: 'My Items',
      icon: 'inventory',
      onPress: () => navigation.navigate('MyItems'),
      showArrow: true,
    },
    {
      title: 'Borrow History',
      icon: 'history',
      onPress: () => navigation.navigate('BorrowHistory'),
      showArrow: true,
    },
    {
      title: 'Notifications',
      icon: 'notifications',
      onPress: () => {},
      showArrow: false,
      rightComponent: (
        <Switch
          value={notificationsEnabled}
          onValueChange={setNotificationsEnabled}
          color={theme.colors.primary}
        />
      ),
    },
    {
      title: 'Dark Mode',
      icon: 'dark-mode',
      onPress: () => {},
      showArrow: false,
      rightComponent: (
        <Switch
          value={darkModeEnabled}
          onValueChange={setDarkModeEnabled}
          color={theme.colors.primary}
        />
      ),
    },
    {
      title: 'Privacy Settings',
      icon: 'security',
      onPress: () => navigation.navigate('PrivacySettings'),
      showArrow: true,
    },
    {
      title: 'Help & Support',
      icon: 'help',
      onPress: () => navigation.navigate('HelpSupport'),
      showArrow: true,
    },
    {
      title: 'About',
      icon: 'info',
      onPress: () => navigation.navigate('About'),
      showArrow: true,
    },
  ];

  // Admin-specific menu items
  const adminMenuItems = [
    {
      title: 'Building Management',
      icon: 'admin-panel-settings',
      onPress: () => navigation.navigate('BuildingManagement'),
      showArrow: true,
    },
    {
      title: 'User Management',
      icon: 'people',
      onPress: () => navigation.navigate('UserManagement'),
      showArrow: true,
    },
    {
      title: 'Analytics',
      icon: 'analytics',
      onPress: () => navigation.navigate('Analytics'),
      showArrow: true,
    },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Profile Header */}
      <Card style={[styles.profileCard, { backgroundColor: theme.colors.primary }]}>
        <Card.Content style={styles.profileContent}>
          <View style={styles.profileHeader}>
            <Avatar.Text
              size={80}
              label={user?.firstName?.charAt(0) + user?.lastName?.charAt(0)}
              style={{ backgroundColor: theme.colors.surface }}
              color={theme.colors.primary}
            />
            <View style={styles.profileInfo}>
              <Text style={[styles.profileName, { color: theme.colors.surface }]}>
                {user?.firstName} {user?.lastName}
              </Text>
              <Text style={[styles.profileApartment, { color: theme.colors.primaryLight }]}>
                Apartment {user?.apartmentNumber}
              </Text>
              <Text style={[styles.profileBuilding, { color: theme.colors.primaryLight }]}>
                {user?.buildingId?.name || 'Your Building'}
              </Text>
              {isAdmin() && (
                <View style={[styles.adminBadge, { backgroundColor: theme.colors.accent }]}>
                  <Text style={[styles.adminText, { color: theme.colors.surface }]}>
                    Admin
                  </Text>
                </View>
              )}
            </View>
          </View>
        </Card.Content>
      </Card>

      {/* Stats */}
      <View style={styles.statsContainer}>
        {profileStats.map((stat, index) => (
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

      {/* Menu Items */}
      <Card style={[styles.menuCard, { backgroundColor: theme.colors.surface }]}>
        <Card.Content>
          {menuItems.map((item, index) => (
            <React.Fragment key={index}>
              <TouchableOpacity onPress={item.onPress} style={styles.menuItem}>
                <View style={styles.menuItemLeft}>
                  <MaterialIcons
                    name={item.icon}
                    size={24}
                    color={theme.colors.textSecondary}
                    style={styles.menuIcon}
                  />
                  <Text style={[styles.menuTitle, { color: theme.colors.text }]}>
                    {item.title}
                  </Text>
                </View>
                <View style={styles.menuItemRight}>
                  {item.rightComponent}
                  {item.showArrow && (
                    <MaterialIcons
                      name="chevron-right"
                      size={24}
                      color={theme.colors.textSecondary}
                    />
                  )}
                </View>
              </TouchableOpacity>
              {index < menuItems.length - 1 && (
                <Divider style={styles.menuDivider} />
              )}
            </React.Fragment>
          ))}
        </Card.Content>
      </Card>

      {/* Admin Menu Items */}
      {isAdmin() && (
        <Card style={[styles.menuCard, { backgroundColor: theme.colors.surface }]}>
          <Card.Content>
            <Text style={[styles.adminSectionTitle, { color: theme.colors.text }]}>
              Admin Tools
            </Text>
            {adminMenuItems.map((item, index) => (
              <React.Fragment key={index}>
                <TouchableOpacity onPress={item.onPress} style={styles.menuItem}>
                  <View style={styles.menuItemLeft}>
                    <MaterialIcons
                      name={item.icon}
                      size={24}
                      color={theme.colors.accent}
                      style={styles.menuIcon}
                    />
                    <Text style={[styles.menuTitle, { color: theme.colors.text }]}>
                      {item.title}
                    </Text>
                  </View>
                  <View style={styles.menuItemRight}>
                    <MaterialIcons
                      name="chevron-right"
                      size={24}
                      color={theme.colors.textSecondary}
                    />
                  </View>
                </TouchableOpacity>
                {index < adminMenuItems.length - 1 && (
                  <Divider style={styles.menuDivider} />
                )}
              </React.Fragment>
            ))}
          </Card.Content>
        </Card>
      )}

      {/* Logout Button */}
      <View style={styles.logoutContainer}>
        <Button
          mode="outlined"
          onPress={handleLogout}
          style={[styles.logoutButton, { borderColor: theme.colors.error }]}
          labelStyle={[styles.logoutButtonLabel, { color: theme.colors.error }]}
        >
          Logout
        </Button>
      </View>

      {/* App Version */}
      <View style={styles.versionContainer}>
        <Text style={[styles.versionText, { color: theme.colors.textSecondary }]}>
          Society Circle v1.0.0
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  profileCard: {
    margin: 16,
    elevation: 4,
  },
  profileContent: {
    paddingVertical: 24,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileInfo: {
    marginLeft: 16,
    flex: 1,
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  profileApartment: {
    fontSize: 16,
    marginBottom: 2,
  },
  profileBuilding: {
    fontSize: 14,
    marginBottom: 8,
  },
  adminBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  adminText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  statCard: {
    width: '48%',
    marginBottom: 8,
    marginHorizontal: '1%',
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
  menuCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    elevation: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIcon: {
    marginRight: 16,
  },
  menuTitle: {
    fontSize: 16,
  },
  menuItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuDivider: {
    marginLeft: 40,
  },
  adminSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#FF9800',
  },
  logoutContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  logoutButton: {
    borderWidth: 2,
    paddingVertical: 8,
  },
  logoutButtonLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  versionContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  versionText: {
    fontSize: 12,
  },
});

export default ProfileScreen; 