import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Switch,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '../../components/Card';

const SettingsScreen = () => {
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [autoBackup, setAutoBackup] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(false);

  const handleExportData = () => {
    Alert.alert(
      'Export Data',
      'This feature will export all system data to a CSV file.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Export', onPress: () => {
          Alert.alert('Success', 'Data export initiated. You will receive an email when ready.');
        }}
      ]
    );
  };

  const handleClearCache = () => {
    Alert.alert(
      'Clear Cache',
      'This will clear all cached data. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: () => {
          Alert.alert('Success', 'Cache cleared successfully.');
        }}
      ]
    );
  };

  const handleResetSettings = () => {
    Alert.alert(
      'Reset Settings',
      'This will reset all settings to default values. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: () => {
          setNotifications(true);
          setDarkMode(false);
          setAutoBackup(true);
          setEmailAlerts(false);
          Alert.alert('Success', 'Settings reset to default values.');
        }}
      ]
    );
  };

  const SettingItem = ({ 
    icon, 
    title, 
    subtitle, 
    rightComponent, 
    onPress 
  }: {
    icon: string;
    title: string;
    subtitle?: string;
    rightComponent?: React.ReactNode;
    onPress?: () => void;
  }) => (
    <TouchableOpacity 
      style={styles.settingItem} 
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.settingLeft}>
        <View style={styles.settingIcon}>
          <Ionicons name={icon as any} size={20} color="#667eea" />
        </View>
        <View style={styles.settingText}>
          <Text style={styles.settingTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      {rightComponent && (
        <View style={styles.settingRight}>
          {rightComponent}
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.titleContainer}>
            <Ionicons name="settings-outline" size={28} color="#667eea" />
            <Text style={styles.title}>System Settings</Text>
          </View>
          <Text style={styles.subtitle}>Manage your system preferences and configurations</Text>
        </View>
      </View>

      {/* General Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>General</Text>
        <Card style={styles.settingsCard}>
          <SettingItem
            icon="notifications-outline"
            title="Push Notifications"
            subtitle="Receive notifications for important updates"
            rightComponent={
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ false: '#e5e7eb', true: '#667eea' }}
                thumbColor={notifications ? '#ffffff' : '#f4f3f4'}
              />
            }
          />
          <View style={styles.divider} />
          <SettingItem
            icon="moon-outline"
            title="Dark Mode"
            subtitle="Switch to dark theme"
            rightComponent={
              <Switch
                value={darkMode}
                onValueChange={setDarkMode}
                trackColor={{ false: '#e5e7eb', true: '#667eea' }}
                thumbColor={darkMode ? '#ffffff' : '#f4f3f4'}
              />
            }
          />
          <View style={styles.divider} />
          <SettingItem
            icon="mail-outline"
            title="Email Alerts"
            subtitle="Receive email notifications"
            rightComponent={
              <Switch
                value={emailAlerts}
                onValueChange={setEmailAlerts}
                trackColor={{ false: '#e5e7eb', true: '#667eea' }}
                thumbColor={emailAlerts ? '#ffffff' : '#f4f3f4'}
              />
            }
          />
        </Card>
      </View>

      {/* Data & Backup */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data & Backup</Text>
        <Card style={styles.settingsCard}>
          <SettingItem
            icon="cloud-upload-outline"
            title="Auto Backup"
            subtitle="Automatically backup data daily"
            rightComponent={
              <Switch
                value={autoBackup}
                onValueChange={setAutoBackup}
                trackColor={{ false: '#e5e7eb', true: '#667eea' }}
                thumbColor={autoBackup ? '#ffffff' : '#f4f3f4'}
              />
            }
          />
          <View style={styles.divider} />
          <SettingItem
            icon="download-outline"
            title="Export Data"
            subtitle="Download all system data"
            rightComponent={
              <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
            }
            onPress={handleExportData}
          />
        </Card>
      </View>

      {/* System */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>System</Text>
        <Card style={styles.settingsCard}>
          <SettingItem
            icon="trash-outline"
            title="Clear Cache"
            subtitle="Free up storage space"
            rightComponent={
              <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
            }
            onPress={handleClearCache}
          />
          <View style={styles.divider} />
          <SettingItem
            icon="refresh-outline"
            title="Reset Settings"
            subtitle="Restore default settings"
            rightComponent={
              <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
            }
            onPress={handleResetSettings}
          />
        </Card>
      </View>

      {/* About */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <Card style={styles.settingsCard}>
          <SettingItem
            icon="information-circle-outline"
            title="App Version"
            subtitle="1.0.0"
            rightComponent={
              <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
            }
            onPress={() => Alert.alert('Version', 'School Management System v1.0.0')}
          />
          <View style={styles.divider} />
          <SettingItem
            icon="help-circle-outline"
            title="Help & Support"
            subtitle="Get help and contact support"
            rightComponent={
              <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
            }
            onPress={() => Alert.alert('Support', 'Contact support at support@school.com')}
          />
        </Card>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>School Management System</Text>
        <Text style={styles.footerSubtext}>© 2025 All rights reserved</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerLeft: {
    flex: 1,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginLeft: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 36,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 15,
  },
  settingsCard: {
    padding: 0,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#ffffff',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f9ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  settingSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  settingRight: {
    marginLeft: 12,
  },
  divider: {
    height: 1,
    backgroundColor: '#f3f4f6',
    marginLeft: 68,
  },
  footer: {
    padding: 30,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  footerSubtext: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
});

export default SettingsScreen;
