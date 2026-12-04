import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Shield,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Sparkles,
} from 'lucide-react-native';
import { darkPalette } from '../theme/colors';

interface AdminAuthScreenProps {
  validPassword: string;
  onUpdatePassword: (newPassword: string) => void;
  onLoginSuccess: (adminEmail: string) => void;
}

const ALLOWED_ADMIN_EMAILS = [
  'admin@besides.app',
  'superadmin@besides.app',
  'moderator@besides.app',
  'support@besides.app',
];

export const AdminAuthScreen: React.FC<AdminAuthScreenProps> = ({
  validPassword,
  onUpdatePassword,
  onLoginSuccess,
}) => {
  const [viewMode, setViewMode] = useState<'login' | 'forgot_email' | 'forgot_reset'>('login');

  // Login fields
  const [email, setEmail] = useState('admin@besides.app');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Forgot password fields
  const [resetEmail, setResetEmail] = useState('admin@besides.app');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleLogin = () => {
    setErrorMsg('');
    setSuccessMsg('');
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const isAllowedEmail =
        ALLOWED_ADMIN_EMAILS.includes(normalizedEmail) || normalizedEmail.endsWith('@besides.app');

      if (!isAllowedEmail) {
        setErrorMsg('Unauthorized admin email. Use admin@besides.app');
        return;
      }

      if (password !== validPassword) {
        setErrorMsg(`Invalid password. Temporary password is "${validPassword}"`);
        return;
      }

      onLoginSuccess(normalizedEmail);
    }, 350);
  };

  const handleFillDemo = () => {
    setEmail('admin@besides.app');
    setPassword(validPassword);
    setErrorMsg('');
  };

  const handleSendResetCode = () => {
    setErrorMsg('');
    const normalized = resetEmail.trim().toLowerCase();
    if (!normalized || !normalized.includes('@')) {
      setErrorMsg('Please enter a valid admin email address.');
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setViewMode('forgot_reset');
      setSuccessMsg('Verification code sent! (Demo OTP: 482910)');
    }, 350);
  };

  const handleConfirmReset = () => {
    setErrorMsg('');
    if (otpCode.trim() !== '482910') {
      setErrorMsg('Invalid verification code. Use demo code 482910.');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    onUpdatePassword(newPassword);
    setPassword(newPassword);
    setEmail(resetEmail.trim().toLowerCase());
    setViewMode('login');
    setOtpCode('');
    setNewPassword('');
    setConfirmPassword('');
    setSuccessMsg('Password updated! You can now sign in with your new password.');
  };

  return (
    <ScrollView
      contentContainerStyle={styles.pageContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Ambient Background Glows */}
      <View style={styles.glowTopLeft} pointerEvents="none" />
      <View style={styles.glowBottomRight} pointerEvents="none" />

      <View style={styles.authCard}>
        {/* Brand Header */}
        <View style={styles.brandHeader}>
          <LinearGradient
            colors={[darkPalette.gradientStart, darkPalette.gradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.logoBadge}
          >
            <Shield size={26} color="#FFFFFF" strokeWidth={2.3} />
          </LinearGradient>
          <View>
            <Text style={styles.brandTitle}>BESIDES ADMIN</Text>
            <Text style={styles.brandSubtitle}>Centralized Platform Control • MVP v1</Text>
          </View>
        </View>

        {errorMsg ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        {successMsg ? (
          <View style={styles.successBanner}>
            <CheckCircle2 size={16} color={darkPalette.success} style={{ marginRight: 8 }} />
            <Text style={styles.successText}>{successMsg}</Text>
          </View>
        ) : null}

        {viewMode === 'login' && (
          <View>
            <Text style={styles.formHeading}>Super Admin Sign In</Text>
            <Text style={styles.formSubheading}>
              Sign in with your administrator email and password to access the control panel.
            </Text>

            {/* Temporary Password Info Box */}
            <View style={styles.tempCredsBox}>
              <View style={styles.tempCredsHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Sparkles size={14} color={darkPalette.primaryLight} />
                  <Text style={styles.tempCredsTitle}>Temporary Admin Credentials</Text>
                </View>
                <TouchableOpacity onPress={handleFillDemo} style={styles.fillBtn} activeOpacity={0.8}>
                  <Text style={styles.fillBtnText}>Auto-Fill</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.tempCredsLine}>
                Email: <Text style={styles.tempCredsValue}>admin@besides.app</Text>
              </Text>
              <Text style={styles.tempCredsLine}>
                Temp Password: <Text style={styles.tempCredsValue}>{validPassword}</Text>
              </Text>
            </View>

            {/* Email Input */}
            <Text style={styles.inputLabel}>Admin Email</Text>
            <View style={styles.inputWrapper}>
              <Mail size={18} color={darkPalette.textSecondary} style={{ marginRight: 10 }} />
              <TextInput
                style={styles.textInput}
                value={email}
                onChangeText={setEmail}
                placeholder="admin@besides.app"
                placeholderTextColor={darkPalette.textMuted}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            {/* Password Input */}
            <View style={styles.passwordLabelRow}>
              <Text style={styles.inputLabel}>Password</Text>
              <TouchableOpacity
                onPress={() => {
                  setErrorMsg('');
                  setSuccessMsg('');
                  setViewMode('forgot_email');
                }}
              >
                <Text style={styles.forgotLink}>Forgot Password?</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.inputWrapper}>
              <Lock size={18} color={darkPalette.textSecondary} style={{ marginRight: 10 }} />
              <TextInput
                style={styles.textInput}
                value={password}
                onChangeText={setPassword}
                placeholder="Enter password"
                placeholderTextColor={darkPalette.textMuted}
                secureTextEntry={!showPassword}
                onSubmitEditing={handleLogin}
              />
              <TouchableOpacity
                onPress={() => setShowPassword((p) => !p)}
                style={{ padding: 4 }}
              >
                {showPassword ? (
                  <EyeOff size={18} color={darkPalette.textSecondary} />
                ) : (
                  <Eye size={18} color={darkPalette.textSecondary} />
                )}
              </TouchableOpacity>
            </View>

            {/* Sign In Button */}
            <TouchableOpacity
              onPress={handleLogin}
              disabled={isLoading}
              activeOpacity={0.85}
              style={{ marginTop: 18 }}
            >
              <LinearGradient
                colors={[darkPalette.gradientStart, darkPalette.gradientEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.primaryBtn}
              >
                {isLoading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.primaryBtnText}>Sign In to Admin Panel</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {viewMode === 'forgot_email' && (
          <View>
            <TouchableOpacity
              onPress={() => {
                setErrorMsg('');
                setSuccessMsg('');
                setViewMode('login');
              }}
              style={styles.backRow}
            >
              <ArrowLeft size={16} color={darkPalette.textSecondary} style={{ marginRight: 6 }} />
              <Text style={styles.backText}>Back to Sign In</Text>
            </TouchableOpacity>

            <Text style={styles.formHeading}>Reset Admin Password</Text>
            <Text style={styles.formSubheading}>
              Enter your registered admin email to receive a 6-digit password reset code.
            </Text>

            <Text style={styles.inputLabel}>Admin Email</Text>
            <View style={styles.inputWrapper}>
              <Mail size={18} color={darkPalette.textSecondary} style={{ marginRight: 10 }} />
              <TextInput
                style={styles.textInput}
                value={resetEmail}
                onChangeText={setResetEmail}
                placeholder="admin@besides.app"
                placeholderTextColor={darkPalette.textMuted}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            <TouchableOpacity
              onPress={handleSendResetCode}
              disabled={isLoading}
              activeOpacity={0.85}
              style={{ marginTop: 18 }}
            >
              <LinearGradient
                colors={[darkPalette.gradientStart, darkPalette.gradientEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.primaryBtn}
              >
                {isLoading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.primaryBtnText}>Send Reset Code</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {viewMode === 'forgot_reset' && (
          <View>
            <TouchableOpacity
              onPress={() => {
                setErrorMsg('');
                setViewMode('forgot_email');
              }}
              style={styles.backRow}
            >
              <ArrowLeft size={16} color={darkPalette.textSecondary} style={{ marginRight: 6 }} />
              <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>

            <Text style={styles.formHeading}>Set New Password</Text>
            <Text style={styles.formSubheading}>
              Enter the 6-digit code sent to {resetEmail} and choose a new password.
            </Text>

            <Text style={styles.inputLabel}>Verification Code (OTP)</Text>
            <View style={styles.inputWrapper}>
              <KeyRound size={18} color={darkPalette.textSecondary} style={{ marginRight: 10 }} />
              <TextInput
                style={styles.textInput}
                value={otpCode}
                onChangeText={setOtpCode}
                placeholder="482910"
                placeholderTextColor={darkPalette.textMuted}
                keyboardType="number-pad"
              />
            </View>

            <Text style={[styles.inputLabel, { marginTop: 12 }]}>New Password</Text>
            <View style={styles.inputWrapper}>
              <Lock size={18} color={darkPalette.textSecondary} style={{ marginRight: 10 }} />
              <TextInput
                style={styles.textInput}
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="Min 6 characters"
                placeholderTextColor={darkPalette.textMuted}
                secureTextEntry
              />
            </View>

            <Text style={[styles.inputLabel, { marginTop: 12 }]}>Confirm New Password</Text>
            <View style={styles.inputWrapper}>
              <Lock size={18} color={darkPalette.textSecondary} style={{ marginRight: 10 }} />
              <TextInput
                style={styles.textInput}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Re-enter new password"
                placeholderTextColor={darkPalette.textMuted}
                secureTextEntry
              />
            </View>

            <TouchableOpacity
              onPress={handleConfirmReset}
              activeOpacity={0.85}
              style={{ marginTop: 18 }}
            >
              <LinearGradient
                colors={[darkPalette.gradientStart, darkPalette.gradientEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.primaryBtn}
              >
                <Text style={styles.primaryBtnText}>Update Password & Continue</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.footerRow}>
          <Text style={styles.footerText}>
            Route: <Text style={{ color: darkPalette.accentCyan }}>/admin</Text> • CODTECH IT SOLUTIONS PVT LTD
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  pageContainer: {
    flexGrow: 1,
    minHeight: Platform.OS === 'web' ? ('100vh' as any) : 700,
    backgroundColor: darkPalette.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    position: 'relative',
  },
  glowTopLeft: {
    position: 'absolute',
    top: -120,
    left: -120,
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: 'rgba(224, 40, 125, 0.14)',
    ...(Platform.OS === 'web' ? ({ filter: 'blur(90px)' } as any) : {}),
  },
  glowBottomRight: {
    position: 'absolute',
    bottom: -120,
    right: -120,
    width: 380,
    height: 380,
    borderRadius: 190,
    backgroundColor: 'rgba(138, 43, 226, 0.14)',
    ...(Platform.OS === 'web' ? ({ filter: 'blur(90px)' } as any) : {}),
  },
  authCard: {
    width: '100%',
    maxWidth: 450,
    backgroundColor: darkPalette.card,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: darkPalette.cardBorder,
    padding: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.45,
    shadowRadius: 28,
    elevation: 10,
  },
  brandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 22,
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: darkPalette.cardBorder,
  },
  logoBadge: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  brandSubtitle: {
    color: darkPalette.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  formHeading: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '800',
    marginBottom: 6,
  },
  formSubheading: {
    color: darkPalette.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 18,
  },
  tempCredsBox: {
    backgroundColor: 'rgba(224, 40, 125, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(224, 40, 125, 0.35)',
    borderRadius: 14,
    padding: 12,
    marginBottom: 18,
  },
  tempCredsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  tempCredsTitle: {
    color: darkPalette.primaryLight,
    fontSize: 12,
    fontWeight: '800',
  },
  fillBtn: {
    backgroundColor: darkPalette.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  fillBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  tempCredsLine: {
    color: darkPalette.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  tempCredsValue: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  inputLabel: {
    color: darkPalette.textSecondary,
    fontSize: 12.5,
    fontWeight: '700',
    marginBottom: 7,
  },
  passwordLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  forgotLink: {
    color: darkPalette.primaryLight,
    fontSize: 12.5,
    fontWeight: '700',
    marginBottom: 7,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: darkPalette.inputBg,
    borderWidth: 1,
    borderColor: darkPalette.inputBorder,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 46,
  },
  textInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : {}),
  },
  primaryBtn: {
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  errorBanner: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    borderRadius: 10,
    padding: 10,
    marginBottom: 14,
  },
  errorText: {
    color: '#FCA5A5',
    fontSize: 12.5,
    fontWeight: '600',
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
    borderRadius: 10,
    padding: 10,
    marginBottom: 14,
  },
  successText: {
    color: '#6EE7B7',
    fontSize: 12.5,
    fontWeight: '600',
    flex: 1,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  backText: {
    color: darkPalette.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  footerRow: {
    marginTop: 22,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: darkPalette.cardBorder,
    alignItems: 'center',
  },
  footerText: {
    color: darkPalette.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
});
