import React from 'react';
import { ArrowLeft, Mic } from 'lucide-react';
import { LessonPack } from '../../domain/models/types';
import { ShadowingPracticeScreen } from '../components/ShadowingPracticeScreen';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { Button } from '../components/ui/Button';
import { EmptyStateCard } from '../components/ui/EmptyStateCard';
import { PageContainer } from '../components/ui/PageContainer';
import { StatusBadge } from '../components/ui/StatusBadge';

interface ShadowingScreenProps {
  pack?: LessonPack | null;
  onBack: () => void;
  className?: string;
}

export const ShadowingScreen: React.FC<ShadowingScreenProps> = ({
  pack,
  onBack,
  className = '',
}) => {
  const {
    play,
    stop,
    isPlaying,
    currentPlayingText,
    playbackRate,
    setPlaybackRate,
    startShadowingLoop,
    stopShadowingLoop,
    isShadowingLoop,
    activeTurnIndex,
    shadowingTurnDelay,
    setShadowingTurnDelay,
    playShadowingRamp,
    isRamping,
    rampPhase,
  } = useAudioPlayer();

  if (!pack) {
    return (
      <PageContainer size="standard" spacing="compact" className={className}>
        <EmptyStateCard
          icon={<Mic className="w-6 h-6" />}
          title="Loading lesson dialogue audio..."
          description="Select a lesson pack to start interactive shadowing and pitch-contour drills."
          action={
            <Button variant="secondary" size="sm" onClick={onBack} leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Return to Dashboard
            </Button>
          }
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer size="wide" spacing="compact" className={`space-y-4 ${className}`}>
      {/* Navigation Top Bar */}
      <div className="flex items-center space-x-3 pb-1">
        <Button
          variant="secondary"
          size="sm"
          onClick={onBack}
          title="Back to Dashboard"
          aria-label="Back to Dashboard"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex items-center flex-wrap gap-2">
          <StatusBadge tone="sky" size="sm" icon={<Mic className="w-3.5 h-3.5" />}>
            Shadowing Audio Workbench (発音練習)
          </StatusBadge>
          <span className="text-xs font-mono text-muted-foreground">
            {pack.id.toUpperCase()} • {pack.title}
          </span>
        </div>
      </div>

      {/* Embedded Shadowing Practice Screen */}
      <ShadowingPracticeScreen
        pack={pack}
        isPlaying={isPlaying}
        currentPlayingText={currentPlayingText}
        play={play}
        stop={stop}
        isShadowingLoop={isShadowingLoop}
        shadowingTurnDelay={shadowingTurnDelay}
        setShadowingTurnDelay={setShadowingTurnDelay}
        activeTurnIndex={activeTurnIndex}
        startShadowingLoop={startShadowingLoop}
        stopShadowingLoop={stopShadowingLoop}
        playbackRate={playbackRate}
        setPlaybackRate={setPlaybackRate}
        playShadowingRamp={playShadowingRamp}
        isRamping={isRamping}
        rampPhase={rampPhase}
        onProceed={onBack}
      />
    </PageContainer>
  );
};
