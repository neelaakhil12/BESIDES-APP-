import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  LayoutDashboard,
  Users,
  Video,
  Mic,
  Sliders,
  MessageCircle,
  MapPin,
  Music,
  Flag,
  Bell,
  BarChart3,
  Globe,
  ShieldCheck,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react-native';
import { darkPalette } from '../theme/colors';
import { AdminAuthScreen } from './AdminAuthScreen';
import {
  AdminNavId,
  INITIAL_USERS,
  INITIAL_VIDEOS,
  INITIAL_VOICE_BIOS,
  INITIAL_CHAT_REPORTS,
  INITIAL_MUSIC,
  INITIAL_FILTERS,
  INITIAL_COMPLAINTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_STAFF,
  INITIAL_AUDIT_LOGS,
  UserStatus,
  AdminVideoRecord,
  AdminVoiceBioRecord,
  AdminChatReport,
  AdminComplaint,
  AdminNotificationLog,
  AdminStaffMember,
} from './adminData';
import {
  DashboardView,
  UsersView,
  VideosView,
  VoiceBiosView,
  FeedAlgoView,
} from './AdminDashboardViews';
import {
  ChatManagementView,
  MapsManagementView,
  MusicFiltersView,
  ReportsComplaintsView,
  NotificationsView,
} from './AdminOperationsViews';
import {
  AnalyticsView,
  WebsiteManagementView,
  AdminStaffView,
  PlatformSettingsView,
} from './AdminSystemViews';

const NAV_ITEMS: { id: AdminNavId; label: string; icon: React.ComponentType<any> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'videos', label: 'Videos & Moments', icon: Video },
  { id: 'voice_bios', label: 'Voice Bios', icon: Mic },
  { id: 'feed_algo', label: 'Feed & Algorithms', icon: Sliders },
  { id: 'chat', label: 'Chat Management', icon: MessageCircle },
  { id: 'maps', label: 'Maps Management', icon: MapPin },
  { id: 'music_filters', label: 'Music & Filters', icon: Music },
  { id: 'reports', label: 'Reports & Complaints', icon: Flag },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'website', label: 'Website Management', icon: Globe },
  { id: 'admin_staff', label: 'Admin & Staff', icon: ShieldCheck },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const DEFAULT_TEMP_PASSWORD = 'Beside@2026';

export const AdminApp: React.FC<{ onExitToApp?: () => void }> = ({ onExitToApp }) => {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 920;

  // Auth State (with temporary password + Forgot Password update support)
  const [adminPassword, setAdminPassword] = useState<string>(DEFAULT_TEMP_PASSWORD);
  const [loggedInAdminEmail, setLoggedInAdminEmail] = useState<string | null>(null);
  const [activeNav, setActiveNav] = useState<AdminNavId>('dashboard');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Centralized Platform State
  const [users, setUsers] = useState(INITIAL_USERS);
  const [videos, setVideos] = useState(INITIAL_VIDEOS);
  const [voiceBios, setVoiceBios] = useState(INITIAL_VOICE_BIOS);
  const [chatReports, setChatReports] = useState(INITIAL_CHAT_REPORTS);
  const [tracks, setTracks] = useState(INITIAL_MUSIC);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [complaints, setComplaints] = useState(INITIAL_COMPLAINTS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [staff, setStaff] = useState(INITIAL_STAFF);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        const savedEmail = window.localStorage.getItem('besides_admin_email');
        const savedPass = window.localStorage.getItem('besides_admin_temp_pass');
        if (savedPass) setAdminPassword(savedPass);
        if (savedEmail) setLoggedInAdminEmail(savedEmail);
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  const addAudit = (action: string, target: string) => {
    setAuditLogs((prev) => [
      {
        id: `al-${Date.now()}`,
        actor: loggedInAdminEmail || 'Super Admin',
        role: 'Super Admin',
        action,
        target,
        timestamp: 'Just now',
      },
      ...prev,
    ]);
  };

  const handleLoginSuccess = (email: string) => {
    setLoggedInAdminEmail(email);
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('besides_admin_email', email);
      } catch {}
    }
  };

  const handleUpdatePassword = (newPass: string) => {
    setAdminPassword(newPass);
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('besides_admin_temp_pass', newPass);
      } catch {}
    }
  };

  const handleLogout = () => {
    setLoggedInAdminEmail(null);
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem('besides_admin_email');
      } catch {}
    }
  };

  // If not authenticated, show Admin Login / Forgot Password Screen
  if (!loggedInAdminEmail) {
    return (
      <AdminAuthScreen
        validPassword={adminPassword}
        onUpdatePassword={handleUpdatePassword}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  const openComplaintsCount = complaints.filter((c) => c.status === 'open').length;

  const renderSidebarContent = () => (
    <View style={styles.sidebarInner}>
      <View style={styles.sidebarBrand}>
        <LinearGradient
          colors={[darkPalette.gradientStart, darkPalette.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.sidebarLogo}
        >
          <ShieldCheck size={20} color="#FFFFFF" />
        </LinearGradient>
        <View>
          <Text style={styles.sidebarBrandTitle}>BESIDES</Text>
          <Text style={styles.sidebarBrandSub}>Admin Panel v1</Text>
        </View>
      </View>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeNav === item.id;
          return (
            <TouchableOpacity
              key={item.id}
              onPress={() => {
                setActiveNav(item.id);
                setMobileDrawerOpen(false);
              }}
              style={[styles.navItem, isActive && styles.navItemActive]}
              activeOpacity={0.75}
            >
              <Icon
                size={17}
                color={isActive ? darkPalette.primaryLight : darkPalette.textSecondary}
              />
              <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>
                {item.label}
              </Text>
              {item.id === 'reports' && openComplaintsCount > 0 && (
                <View style={styles.navBadge}>
                  <Text style={styles.navBadgeText}>{openComplaintsCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.sidebarFooter}>
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <LogOut size={16} color="#F87171" />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.shell}>
      {/* Desktop Permanent Sidebar */}
      {isDesktop && <View style={styles.sidebar}>{renderSidebarContent()}</View>}

      {/* Mobile/Tablet Slide-Over Drawer */}
      {!isDesktop && mobileDrawerOpen && (
        <View style={styles.drawerOverlay}>
          <View style={styles.drawerPanel}>
            <TouchableOpacity
              style={styles.drawerCloseBtn}
              onPress={() => setMobileDrawerOpen(false)}
            >
              <X size={20} color="#FFFFFF" />
            </TouchableOpacity>
            {renderSidebarContent()}
          </View>
          <TouchableOpacity
            style={{ flex: 1 }}
            onPress={() => setMobileDrawerOpen(false)}
          />
        </View>
      )}

      {/* Main Content Column */}
      <View style={styles.mainColumn}>
        {/* Top Navigation Header */}
        <View style={styles.topHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            {!isDesktop && (
              <TouchableOpacity
                style={styles.menuBtn}
                onPress={() => setMobileDrawerOpen(true)}
              >
                <Menu size={20} color="#FFFFFF" />
              </TouchableOpacity>
            )}
            <View>
              <Text style={styles.topHeaderTitle}>
                {NAV_ITEMS.find((n) => n.id === activeNav)?.label}
              </Text>
              <Text style={styles.topHeaderSub}>
                Signed in as {loggedInAdminEmail}
              </Text>
            </View>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <TouchableOpacity
              style={styles.exitAppBtn}
              onPress={() => {
                if (onExitToApp) {
                  onExitToApp();
                } else if (Platform.OS === 'web' && typeof window !== 'undefined') {
                  window.location.href = '/';
                }
              }}
            >
              <ExternalLink size={14} color={darkPalette.accentCyan} />
              <Text style={styles.exitAppText}>Open App</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Scrollable Active Module View */}
        <ScrollView
          style={styles.contentScroll}
          contentContainerStyle={styles.contentPadding}
          showsVerticalScrollIndicator={false}
        >
          {activeNav === 'dashboard' && (
            <DashboardView
              users={users}
              videos={videos}
              voiceBios={voiceBios}
              openComplaintsCount={openComplaintsCount}
              onNavigate={(tab) => setActiveNav(tab)}
            />
          )}

          {activeNav === 'users' && (
            <UsersView
              users={users}
              onUpdateStatus={(userId: string, status: UserStatus) => {
                setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, status } : u)));
                addAudit(`Changed user status to ${status}`, userId);
              }}
            />
          )}

          {activeNav === 'videos' && (
            <VideosView
              videos={videos}
              onUpdateVideoStatus={(id: string, status: AdminVideoRecord['status']) => {
                setVideos((prev) => prev.map((v) => (v.id === id ? { ...v, status } : v)));
                addAudit(`Updated video status to ${status}`, id);
              }}
              onEditVideoMeta={(id: string, title: string, category: string, hashtags: string[]) => {
                setVideos((prev) =>
                  prev.map((v) => (v.id === id ? { ...v, title, category, hashtags } : v))
                );
                addAudit('Updated video metadata', id);
              }}
            />
          )}

          {activeNav === 'voice_bios' && (
            <VoiceBiosView
              voiceBios={voiceBios}
              onUpdateVoiceBioStatus={(id: string, status: AdminVoiceBioRecord['status']) => {
                setVoiceBios((prev) => prev.map((vb) => (vb.id === id ? { ...vb, status } : vb)));
                addAudit(`Updated Voice Bio status to ${status}`, id);
              }}
            />
          )}

          {activeNav === 'feed_algo' && <FeedAlgoView />}

          {activeNav === 'chat' && (
            <ChatManagementView
              chatReports={chatReports}
              onUpdateChatReport={(id: string, status: AdminChatReport['status']) => {
                setChatReports((prev) => prev.map((cr) => (cr.id === id ? { ...cr, status } : cr)));
                addAudit(`Updated chat report to ${status}`, id);
              }}
            />
          )}

          {activeNav === 'maps' && <MapsManagementView />}

          {activeNav === 'music_filters' && (
            <MusicFiltersView
              tracks={tracks}
              filters={filters}
              onAddTrack={(title, artist, genre) => {
                setTracks((prev) => [
                  {
                    id: `m-${Date.now()}`,
                    title,
                    artist,
                    genre,
                    duration: '0:30',
                    uses: 0,
                    licensed: true,
                    active: true,
                  },
                  ...prev,
                ]);
                addAudit('Added licensed music track', title);
              }}
              onToggleTrack={(id) =>
                setTracks((prev) => prev.map((t) => (t.id === id ? { ...t, active: !t.active } : t)))
              }
              onDeleteTrack={(id) => setTracks((prev) => prev.filter((t) => t.id !== id))}
              onToggleFilter={(id) =>
                setFilters((prev) => prev.map((f) => (f.id === id ? { ...f, active: !f.active } : f)))
              }
            />
          )}

          {activeNav === 'reports' && (
            <ReportsComplaintsView
              complaints={complaints}
              onUpdateComplaint={(id: string, status: AdminComplaint['status'], note: string) => {
                setComplaints((prev) =>
                  prev.map((c) => (c.id === id ? { ...c, status, resolutionNote: note } : c))
                );
                addAudit(`Marked complaint ${status}`, id);
              }}
            />
          )}

          {activeNav === 'notifications' && (
            <NotificationsView
              logs={notifications}
              onSendNotification={(
                title: string,
                message: string,
                audience: AdminNotificationLog['audience'],
                type: AdminNotificationLog['type']
              ) => {
                setNotifications((prev) => [
                  {
                    id: `n-${Date.now()}`,
                    title,
                    message,
                    audience,
                    type,
                    sentAt: 'Just now',
                    deliveredCount: audience === 'All Users' ? 48210 : 1200,
                  },
                  ...prev,
                ]);
                addAudit(`Sent ${type} notification`, audience);
              }}
            />
          )}

          {activeNav === 'analytics' && <AnalyticsView />}

          {activeNav === 'website' && <WebsiteManagementView />}

          {activeNav === 'admin_staff' && (
            <AdminStaffView
              staff={staff}
              auditLogs={auditLogs}
              onAddStaff={(name: string, email: string, role: AdminStaffMember['role']) => {
                setStaff((prev) => [
                  {
                    id: `st-${Date.now()}`,
                    name,
                    email,
                    role,
                    status: 'active',
                    lastLogin: 'Never',
                    permissions:
                      role === 'Sub-Admin'
                        ? ['Users', 'Videos', 'Reports', 'Analytics']
                        : ['Videos', 'Reports', 'Notifications'],
                  },
                  ...prev,
                ]);
                addAudit(`Created ${role} account`, email);
              }}
              onToggleStaff={(id: string) =>
                setStaff((prev) =>
                  prev.map((s) =>
                    s.id === id
                      ? { ...s, status: s.status === 'active' ? 'disabled' : 'active' }
                      : s
                  )
                )
              }
            />
          )}

          {activeNav === 'settings' && <PlatformSettingsView />}
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: darkPalette.background,
    width: '100%',
    height: '100%',
  },
  sidebar: {
    width: 250,
    backgroundColor: darkPalette.tabBar,
    borderRightWidth: 1,
    borderRightColor: darkPalette.tabBarBorder,
  },
  sidebarInner: {
    flex: 1,
    paddingVertical: 18,
    paddingHorizontal: 14,
  },
  sidebarBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 6,
    paddingBottom: 18,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: darkPalette.cardBorder,
  },
  sidebarLogo: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sidebarBrandTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  sidebarBrandSub: {
    color: darkPalette.textSecondary,
    fontSize: 11,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    marginBottom: 3,
  },
  navItemActive: {
    backgroundColor: 'rgba(224, 40, 125, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(224, 40, 125, 0.35)',
  },
  navLabel: {
    color: darkPalette.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  navLabelActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  navBadge: {
    backgroundColor: darkPalette.danger,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  navBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  sidebarFooter: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: darkPalette.cardBorder,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  logoutText: {
    color: '#FCA5A5',
    fontSize: 13,
    fontWeight: '700',
  },
  mainColumn: {
    flex: 1,
    backgroundColor: darkPalette.background,
  },
  topHeader: {
    height: 66,
    paddingHorizontal: 20,
    backgroundColor: darkPalette.tabBar,
    borderBottomWidth: 1,
    borderBottomColor: darkPalette.tabBarBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  menuBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: darkPalette.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topHeaderTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  topHeaderSub: {
    color: darkPalette.textSecondary,
    fontSize: 11.5,
  },
  exitAppBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: darkPalette.surface,
    borderWidth: 1,
    borderColor: darkPalette.cardBorder,
  },
  exitAppText: {
    color: darkPalette.accentCyan,
    fontSize: 12,
    fontWeight: '700',
  },
  contentScroll: {
    flex: 1,
  },
  contentPadding: {
    padding: 22,
    paddingBottom: 50,
  },
  drawerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    flexDirection: 'row',
    zIndex: 300,
  },
  drawerPanel: {
    width: 265,
    height: '100%',
    backgroundColor: darkPalette.tabBar,
    position: 'relative',
  },
  drawerCloseBtn: {
    position: 'absolute',
    top: 16,
    right: 12,
    zIndex: 20,
    padding: 4,
  },
});
