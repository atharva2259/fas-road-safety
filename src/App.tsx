import { useEffect, useMemo, useState } from 'react';
import { AlertDetailView } from './components/AlertDetailView';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PrivacyArchitecture } from './components/PrivacyArchitecture';
import { SimulatorWorkbench } from './components/SimulatorWorkbench';
import { TrackingDashboard } from './components/TrackingDashboard';
import { INITIAL_DETECTIONS } from './data/initialData';
import { ActiveView, DetectionRecord, ThemeMode } from './types/fas';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('fas-theme');
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [detections, setDetections] = useState<DetectionRecord[]>(INITIAL_DETECTIONS);
  const [activeView, setActiveView] = useState<ActiveView>('platform');
  const [selectedRecordId, setSelectedRecordId] = useState<string>(INITIAL_DETECTIONS[0].id);
  const [triggerNonce, setTriggerNonce] = useState<number>(0);

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('fas-theme', theme);
    } catch {
      // Ignore storage failures
    }
  }, [theme]);

  const scrollToSection = (sectionId: string) => {
    if (activeView !== 'platform') {
      setActiveView('platform');
      window.setTimeout(() => {
        if (sectionId === 'top') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
      return;
    }

    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleRunSimulationFromNav = () => {
    if (activeView !== 'platform') {
      setActiveView('platform');
      window.setTimeout(() => {
        document.getElementById('simulator')?.scrollIntoView({ behavior: 'smooth' });
        setTriggerNonce((n) => n + 1);
      }, 80);
    } else {
      document.getElementById('simulator')?.scrollIntoView({ behavior: 'smooth' });
      setTriggerNonce((n) => n + 1);
    }
  };

  const handleRecordCreated = (record: DetectionRecord) => {
    setDetections((prev) => [
      record,
      ...prev.map((item) => (item.isNew ? { ...item, isNew: false } : item)),
    ]);
  };

  const handleMarkAcknowledged = (id: string) => {
    const nowTime = new Date().toTimeString().slice(0, 8) + '.120';
    setDetections((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const alreadyLogged = item.timeline.some((t) => t.id === 'ack');
        return {
          ...item,
          status: 'Acknowledged',
          timeline: alreadyLogged
            ? item.timeline
            : [
                ...item.timeline,
                {
                  id: 'ack',
                  label: '5. Family Member Confirmed Care Alert',
                  time: nowTime,
                },
              ],
        };
      })
    );
  };

  const handleSendFollowUpSms = (id: string) => {
    const nowTime = new Date().toTimeString().slice(0, 8) + '.405';
    setDetections((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          timeline: [
            ...item.timeline,
            {
              id: `followup-${Date.now()}`,
              label: `${item.timeline.length + 1}. Follow-Up Care SMS Queued to ${item.contact}`,
              time: nowTime,
            },
          ],
        };
      })
    );
  };

  const handleUpdateContact = (id: string, newRawContact: string): string => {
    const cleaned = newRawContact.trim();
    const digits = cleaned.replace(/\D/g, '');
    const last4 = digits.length >= 4 ? digits.slice(-4) : '4821';
    const masked = `+91 ••••• ${last4}`;

    setDetections((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              contact: masked,
              fullContact: cleaned || item.fullContact,
            }
          : item
      )
    );

    return masked;
  };

  const handleInspectRecord = (id: string) => {
    setSelectedRecordId(id);
    setActiveView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedRecord = useMemo(
    () => detections.find((d) => d.id === selectedRecordId) ?? detections[0],
    [detections, selectedRecordId]
  );

  return (
    <div className="min-h-screen flex flex-col bg-surface dark:bg-dark-surface text-on-surface dark:text-dark-on-surface">
      <Navbar
        theme={theme}
        onToggleTheme={setTheme}
        activeView={activeView}
        onNavigateSection={scrollToSection}
        onRunSimulation={handleRunSimulationFromNav}
      />

      {activeView === 'platform' ? (
        <main className="flex-1">
          <HeroSection
            onScrollToSimulator={() => scrollToSection('simulator')}
            onScrollToDashboard={() => scrollToSection('dashboard')}
          />
          <SimulatorWorkbench
            detections={detections}
            onRecordCreated={handleRecordCreated}
            externalTriggerNonce={triggerNonce}
          />
          <TrackingDashboard
            detections={detections}
            onMarkAcknowledged={handleMarkAcknowledged}
            onInspectRecord={handleInspectRecord}
          />
          <PrivacyArchitecture />
        </main>
      ) : (
        <AlertDetailView
          record={selectedRecord}
          onBack={() => scrollToSection('dashboard')}
          onMarkAcknowledged={handleMarkAcknowledged}
          onSendFollowUpSms={handleSendFollowUpSms}
          onUpdateContact={handleUpdateContact}
        />
      )}

      <Footer
        onNavigateSection={scrollToSection}
        onInspectSample={() => handleInspectRecord(detections[0].id)}
      />
    </div>
  );
}
