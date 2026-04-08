'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, Shield, FileText, Scale } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useStore } from '@/lib/store';

interface LegalPagesProps {
  page: 'terms' | 'privacy' | 'dmca' | 'fan-terms';
}

const legalContent: Record<string, { title: string; subtitle: string; icon: React.ElementType; sections: Array<{ heading: string; content: string }> }> = {
  terms: {
    title: 'Terms of Service',
    subtitle: 'Artist Agreement',
    icon: FileText,
    sections: [
      {
        heading: '1. Acceptance of Terms',
        content: 'By creating an account and using The Vault ("the Service"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, you may not use the Service. The Vault reserves the right to modify these Terms at any time, and continued use of the Service constitutes acceptance of any modifications.',
      },
      {
        heading: '2. Copyright Ownership',
        content: 'You retain full ownership and copyright of all music and content ("Content") you upload to The Vault. By uploading Content, you grant The Vault a limited, non-exclusive license to host, stream, and deliver your Content to authorized fans who have successfully unlocked your vault. This license terminates upon deletion of your Content or account.',
      },
      {
        heading: '3. Anti-Piracy Responsibilities',
        content: 'As an artist using The Vault, you acknowledge that the Service is designed to protect your music from unauthorized distribution. You agree not to use the Service to distribute content that infringes upon the intellectual property rights of others. You further agree to implement reasonable gate mechanisms (riddles, time locks, etc.) to prevent unauthorized access to your Content.',
      },
      {
        heading: '4. Content Guidelines',
        content: 'You are solely responsible for all Content you upload. You represent and warrant that: (a) you own or control all rights to the Content; (b) the Content does not violate any applicable law or regulation; (c) the Content does not contain malware, viruses, or harmful code; (d) the Content is not defamatory, obscene, or otherwise objectionable. The Vault reserves the right to remove Content that violates these guidelines.',
      },
      {
        heading: '5. Vault Operations',
        content: 'The Vault provides tools for creating time-limited and gated music releases. Time limits and gate conditions are set by the artist. The Vault is not responsible for any technical failures, server outages, or other issues that may affect the availability of your vaults. All vault operations are provided "as is" without warranty of any kind.',
      },
      {
        heading: '6. Revenue and Fees',
        content: 'The Vault may charge fees for certain premium features. Current fee structures are available on our pricing page. The Vault reserves the right to change pricing with 30 days advance notice. Any revenue sharing arrangements will be specified in separate agreements.',
      },
      {
        heading: '7. Termination',
        content: 'Either party may terminate this agreement at any time. Upon termination, your Content will be deleted within 30 days. The Vault may immediately terminate accounts that violate these Terms or engage in fraudulent activity. Sections 2, 4, and 8 shall survive termination.',
      },
      {
        heading: '8. Limitation of Liability',
        content: 'The Vault shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the Service. Our total liability shall not exceed the amount of fees paid by you in the 12 months preceding the claim.',
      },
    ],
  },
  'fan-terms': {
    title: 'Fan Terms of Service',
    subtitle: 'Fan Access Agreement',
    icon: Shield,
    sections: [
      {
        heading: '1. Acceptance of Terms',
        content: 'By creating a fan account and using The Vault, you agree to these Fan Terms of Service. These terms govern your access to exclusive music content provided by artists on the platform.',
      },
      {
        heading: '2. No Redistribution',
        content: 'You explicitly agree NOT to redistribute, share, copy, or otherwise disseminate any music or content accessed through The Vault. This includes but is not limited to: sharing audio files, recording or screen-capturing playback, sharing riddle answers or gate solutions, or enabling unauthorized access by others. Violation of this term will result in immediate account termination.',
      },
      {
        heading: '3. No Recording',
        content: 'You agree not to record, capture, rip, download, or otherwise create copies of any audio streamed through The Vault. All content is provided for personal, non-commercial listening only during the authorized access window. Any attempt to circumvent playback protections is strictly prohibited.',
      },
      {
        heading: '4. Account Requirements',
        content: 'You must provide accurate information when creating your account. Each person may maintain only one fan account. Account sharing is prohibited. You are responsible for maintaining the security of your account credentials.',
      },
      {
        heading: '5. Content Access',
        content: 'Access to vault content is granted upon successful completion of gate requirements set by the artist. The Vault does not guarantee access to any specific content. Content may become unavailable due to time limits, vault expiration, or removal by the artist.',
      },
      {
        heading: '6. Account Termination',
        content: 'The Vault reserves the right to terminate or suspend your account for: violating these terms, attempting to redistribute content, sharing gate solutions, creating multiple accounts, or engaging in abusive behavior. Upon termination, your access to all vault content will be immediately revoked.',
      },
      {
        heading: '7. DMCA Compliance',
        content: 'The Vault respects intellectual property rights. Fans who engage in copyright infringement will have their accounts permanently terminated and may be reported to relevant authorities. Repeat infringers will be permanently banned from the platform.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How we handle your data',
    icon: Scale,
    sections: [
      {
        heading: '1. Information We Collect',
        content: 'We collect information you provide directly: account details (email, username, avatar), vault creation data (titles, descriptions, gate questions), and usage data (unlock attempts, listening sessions). We also collect device information (browser type, IP address) and cookies for authentication and analytics.',
      },
      {
        heading: '2. How We Use Your Information',
        content: 'Your information is used to: provide and improve the Service, authenticate your account, process vault unlocks, generate dashboard analytics for artists, communicate service updates, and ensure platform security. We do not sell your personal information to third parties.',
      },
      {
        heading: '3. Data Sharing',
        content: 'We may share limited data with artists whose vaults you unlock, including: your username, unlock timestamps, and solve times. This enables fan intelligence features. We may also share data with service providers who assist in operating the platform (hosting, analytics) under strict data processing agreements.',
      },
      {
        heading: '4. Cookies and Tracking',
        content: 'The Vault uses cookies for: session authentication (vault_session, vault_fan_session), preference storage (theme, language), and basic analytics (page views, feature usage). You can control cookie settings through your browser. Disabling cookies may affect Service functionality.',
      },
      {
        heading: '5. Data Security',
        content: 'We implement industry-standard security measures including encrypted connections (HTTPS), secure password storage, regular security audits, and access controls. While we strive to protect your data, no method of transmission over the Internet is 100% secure.',
      },
      {
        heading: '6. Data Retention',
        content: 'We retain your account data for as long as your account is active. Deleted accounts are purged within 30 days. Vault content is retained according to the artist\'s settings. Unlock records are anonymized after 2 years for analytics purposes.',
      },
      {
        heading: '7. Your Rights',
        content: 'You have the right to: access your personal data, request correction of inaccurate data, request deletion of your data (subject to legal obligations), export your data, and withdraw consent for data processing. Contact privacy@thevault.com to exercise these rights.',
      },
      {
        heading: '8. Third-Party Services',
        content: 'The Vault may integrate with third-party services for analytics, payment processing, or content delivery. Each third-party service has its own privacy policy. We encourage you to review their policies. We are not responsible for the privacy practices of third-party services.',
      },
    ],
  },
  dmca: {
    title: 'DMCA Policy',
    subtitle: 'Copyright Infringement',
    icon: Shield,
    sections: [
      {
        heading: '1. Copyright Protection',
        content: 'The Vault respects the intellectual property rights of others and expects its users to do the same. In accordance with the Digital Millennium Copyright Act (DMCA), 17 U.S.C. § 512, we have implemented procedures for receiving and responding to claims of copyright infringement.',
      },
      {
        heading: '2. Reporting Copyright Infringement',
        content: 'If you believe that content on The Vault infringes your copyright, please provide a written DMCA takedown notice to dmca@thevault.com including: (1) identification of the copyrighted work; (2) identification of the infringing material with sufficient detail for us to locate it; (3) your contact information; (4) a statement that you have a good faith belief the use is not authorized; (5) a statement under penalty of perjury that the notice is accurate; (6) your physical or electronic signature.',
      },
      {
        heading: '3. Counter-Notification Process',
        content: 'If your content was removed due to a DMCA notice and you believe the removal was in error, you may file a counter-notification. Include: (1) identification of the removed content; (2) a statement under penalty of perjury that you have a good faith belief the content was removed in error; (3) your name, address, phone number, and consent to jurisdiction; (4) your physical or electronic signature.',
      },
      {
        heading: '4. Repeat Infringer Policy',
        content: 'The Vault will terminate the accounts of users who are determined to be repeat infringers. A "repeat infringer" is any user who has been the subject of three or more valid DMCA takedown notices. We maintain a database of infringement notices to track repeat infringers.',
      },
      {
        heading: '5. Fan Anti-Piracy Measures',
        content: 'Fans found to be redistributing, recording, or sharing vault content will receive: (1) First offense — warning and temporary access restriction; (2) Second offense — 30-day account suspension; (3) Third offense — permanent account termination. All incidents are logged and may be reported to copyright holders.',
      },
      {
        heading: '6. Designated Agent',
        content: 'The Vault\'s designated DMCA agent for receiving takedown notices is: DMCA Agent, The Vault Legal Department, dmca@thevault.com. Please include "DMCA Notice" in the subject line of your email.',
      },
    ],
  },
};

export default function LegalPages({ page }: LegalPagesProps) {
  const navigate = useStore((s) => s.navigate);
  const content = legalContent[page];

  if (!content) return null;

  return (
    <div className="min-h-screen bg-[#0a0a0b]">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#0a0a0b]/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <button
            onClick={() => navigate('landing')}
            className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <h1 className="text-lg font-semibold text-white">{content.title}</h1>
          <div className="w-16" />
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        {/* Title section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="w-16 h-16 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mx-auto mb-4">
            <content.icon className="w-8 h-8 text-purple-400" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-1">{content.title}</h2>
          <p className="text-zinc-400">{content.subtitle}</p>
          <p className="text-xs text-zinc-600 mt-2">Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
        </motion.div>

        {/* Content sections */}
        <div className="space-y-8">
          {content.sections.map((section, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <h3 className="text-base font-semibold text-white mb-2">{section.heading}</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">{section.content}</p>
              {i < content.sections.length - 1 && <Separator className="mt-8 bg-white/5" />}
            </motion.div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-12 pt-6 border-t border-white/5 text-center">
          <p className="text-xs text-zinc-500">© {new Date().getFullYear()} The Vault. All rights reserved.</p>
          <div className="flex justify-center gap-4 mt-3 text-sm">
            <button onClick={() => navigate('legal-terms')} className="text-zinc-500 hover:text-zinc-300 transition-colors">Terms</button>
            <button onClick={() => navigate('legal-privacy')} className="text-zinc-500 hover:text-zinc-300 transition-colors">Privacy</button>
            <button onClick={() => navigate('legal-dmca')} className="text-zinc-500 hover:text-zinc-300 transition-colors">DMCA</button>
            <button onClick={() => navigate('legal-fan-terms')} className="text-zinc-500 hover:text-zinc-300 transition-colors">Fan Terms</button>
          </div>
        </div>
      </main>
    </div>
  );
}
