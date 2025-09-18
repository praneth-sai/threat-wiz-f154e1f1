import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Trophy, Users, Clock, Target, Zap, Crown, Medal, Award } from 'lucide-react';
import { ThreatModel, DiagramNode, StrideCategory } from '@/types/threat-model';

interface Player {
  id: string;
  name: string;
  score: number;
  threatsSubmitted: number;
  isHost: boolean;
}

interface GameSessionProps {
  threatModel: ThreatModel;
  onGameComplete: (results: GameResults) => void;
}

interface GameResults {
  players: Player[];
  totalThreats: number;
  sessionDuration: number;
  topThreats: Array<{
    threat: string;
    submittedBy: string;
    score: number;
  }>;
}

interface GameRound {
  id: string;
  component: DiagramNode;
  timeRemaining: number;
  isActive: boolean;
}

export const GameSession: React.FC<GameSessionProps> = ({
  threatModel,
  onGameComplete
}) => {
  const [gameState, setGameState] = useState<'lobby' | 'playing' | 'results'>('lobby');
  const [players, setPlayers] = useState<Player[]>([
    { id: 'host', name: 'You', score: 0, threatsSubmitted: 0, isHost: true }
  ]);
  const [currentRound, setCurrentRound] = useState<GameRound | null>(null);
  const [roundIndex, setRoundIndex] = useState(0);
  const [threatSubmission, setThreatSubmission] = useState('');
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
  const [gameResults, setGameResults] = useState<GameResults | null>(null);

  const ROUND_DURATION = 120; // 2 minutes per round
  const STRIDE_CATEGORIES: StrideCategory[] = [
    'Spoofing', 'Tampering', 'Repudiation', 
    'Information Disclosure', 'Denial of Service', 'Elevation of Privilege'
  ];

  useEffect(() => {
    if (currentRound?.isActive && currentRound.timeRemaining > 0) {
      const timer = setTimeout(() => {
        setCurrentRound(prev => prev ? {
          ...prev,
          timeRemaining: prev.timeRemaining - 1
        } : null);
      }, 1000);

      return () => clearTimeout(timer);
    } else if (currentRound?.isActive && currentRound.timeRemaining === 0) {
      handleRoundEnd();
    }
  }, [currentRound]);

  const startGame = () => {
    if (threatModel.nodes.length === 0) {
      alert('No components available for threat modeling. Please add components to your diagram first.');
      return;
    }

    setGameState('playing');
    setSessionStartTime(new Date());
    startNextRound();
  };

  const startNextRound = () => {
    if (roundIndex >= threatModel.nodes.length) {
      endGame();
      return;
    }

    const component = threatModel.nodes[roundIndex];
    setCurrentRound({
      id: `round-${roundIndex}`,
      component,
      timeRemaining: ROUND_DURATION,
      isActive: true
    });
  };

  const handleRoundEnd = () => {
    setCurrentRound(prev => prev ? { ...prev, isActive: false } : null);
    
    setTimeout(() => {
      setRoundIndex(prev => prev + 1);
      startNextRound();
    }, 3000); // 3 second pause between rounds
  };

  const submitThreat = () => {
    if (!threatSubmission.trim() || !currentRound) return;

    // Simple scoring algorithm (in real implementation, this would be more sophisticated)
    const score = Math.floor(Math.random() * 100) + 50; // 50-150 points
    
    setPlayers(prev => prev.map(player => 
      player.isHost 
        ? { 
            ...player, 
            score: player.score + score,
            threatsSubmitted: player.threatsSubmitted + 1
          }
        : player
    ));

    setThreatSubmission('');
    
    // In a real implementation, this would send to other players
    console.log(`Threat submitted: ${threatSubmission} (${score} points)`);
  };

  const endGame = () => {
    const sessionDuration = sessionStartTime 
      ? Math.floor((new Date().getTime() - sessionStartTime.getTime()) / 1000 / 60)
      : 0;

    const results: GameResults = {
      players: [...players].sort((a, b) => b.score - a.score),
      totalThreats: players.reduce((sum, p) => sum + p.threatsSubmitted, 0),
      sessionDuration,
      topThreats: [] // Would be populated in real implementation
    };

    setGameResults(results);
    setGameState('results');
    onGameComplete(results);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (gameState === 'lobby') {
    return (
      <div className="p-6 space-y-6">
        <div className="text-center">
          <div className="text-6xl mb-4">🎯</div>
          <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-2">
            Threat Modeling Game
          </h1>
          <p className="text-muted-foreground">
            Collaborative threat identification inspired by Elevation of Privilege
          </p>
        </div>

        <Card className="bg-gradient-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Game Setup
            </CardTitle>
            <CardDescription>
              Ready to start identifying threats in your system?
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-secondary/20 rounded-lg">
                <div className="text-2xl font-bold text-primary">{threatModel.nodes.length}</div>
                <div className="text-sm text-muted-foreground">Components</div>
              </div>
              <div className="text-center p-3 bg-secondary/20 rounded-lg">
                <div className="text-2xl font-bold text-primary">{ROUND_DURATION / 60}</div>
                <div className="text-sm text-muted-foreground">Minutes per Round</div>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-2">Game Rules:</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Each round focuses on one system component</li>
                <li>• Submit threats using STRIDE methodology</li>
                <li>• Earn points for quality and creativity</li>
                <li>• Collaborate to identify all possible threats</li>
              </ul>
            </div>

            <Separator />

            <div>
              <h4 className="font-medium mb-3 flex items-center gap-2">
                <Users className="w-4 h-4" />
                Players ({players.length})
              </h4>
              <div className="space-y-2">
                {players.map(player => (
                  <div key={player.id} className="flex items-center justify-between p-2 bg-secondary/30 rounded">
                    <span className="flex items-center gap-2">
                      {player.isHost && <Crown className="w-4 h-4 text-yellow-500" />}
                      {player.name}
                    </span>
                    <Badge variant={player.isHost ? "default" : "secondary"}>
                      {player.isHost ? "Host" : "Player"}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>

            <Button 
              onClick={startGame}
              className="w-full bg-gradient-primary hover:shadow-cyber transition-all duration-300"
              disabled={threatModel.nodes.length === 0}
            >
              <Zap className="w-4 h-4 mr-2" />
              Start Game
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (gameState === 'playing' && currentRound) {
    const progress = ((ROUND_DURATION - currentRound.timeRemaining) / ROUND_DURATION) * 100;

    return (
      <div className="p-6 space-y-6">
        {/* Game Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Round {roundIndex + 1} of {threatModel.nodes.length}</h2>
            <p className="text-muted-foreground">Analyzing: {currentRound.component.data.label}</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-mono font-bold text-primary">
              {formatTime(currentRound.timeRemaining)}
            </div>
            <div className="text-sm text-muted-foreground">Time Remaining</div>
          </div>
        </div>

        <Progress value={progress} className="h-2" />

        {/* Current Component */}
        <Card className="bg-gradient-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Current Component
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center p-6">
              <Badge variant="outline" className="mb-4 text-lg px-4 py-2">
                {currentRound.component.type.toUpperCase()}
              </Badge>
              <h3 className="text-2xl font-bold mb-2">{currentRound.component.data.label}</h3>
              <p className="text-muted-foreground">
                {currentRound.component.data.description || 'No description provided'}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* STRIDE Categories */}
        <Card className="bg-gradient-card border-border">
          <CardHeader>
            <CardTitle>STRIDE Categories</CardTitle>
            <CardDescription>Consider these threat types for the current component</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              {STRIDE_CATEGORIES.map(category => (
                <Badge key={category} variant="secondary" className="justify-center p-2">
                  {category}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Threat Submission */}
        {currentRound.isActive && (
          <Card className="bg-gradient-card border-border">
            <CardHeader>
              <CardTitle>Submit a Threat</CardTitle>
              <CardDescription>
                Describe a potential threat for this component
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                placeholder="e.g., An attacker could inject malicious SQL commands..."
                value={threatSubmission}
                onChange={(e) => setThreatSubmission(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && submitThreat()}
                className="bg-input border-border"
              />
              <Button 
                onClick={submitThreat}
                disabled={!threatSubmission.trim()}
                className="w-full bg-gradient-primary hover:shadow-cyber transition-all duration-300"
              >
                Submit Threat
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Leaderboard */}
        <Card className="bg-gradient-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5" />
              Leaderboard
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {players.sort((a, b) => b.score - a.score).map((player, index) => (
                <div key={player.id} className="flex items-center justify-between p-2 bg-secondary/30 rounded">
                  <div className="flex items-center gap-2">
                    {index === 0 && <Crown className="w-4 h-4 text-yellow-500" />}
                    {index === 1 && <Medal className="w-4 h-4 text-gray-400" />}
                    {index === 2 && <Award className="w-4 h-4 text-orange-500" />}
                    <span>{player.name}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-primary">{player.score}</div>
                    <div className="text-xs text-muted-foreground">
                      {player.threatsSubmitted} threats
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (gameState === 'results' && gameResults) {
    return (
      <div className="p-6 space-y-6">
        <div className="text-center">
          <div className="text-6xl mb-4">🏆</div>
          <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-2">
            Game Complete!
          </h1>
          <p className="text-muted-foreground">
            Session Duration: {gameResults.sessionDuration} minutes
          </p>
        </div>

        <Card className="bg-gradient-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5" />
              Final Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-3 bg-secondary/20 rounded-lg">
                <div className="text-2xl font-bold text-primary">{gameResults.players.length}</div>
                <div className="text-sm text-muted-foreground">Players</div>
              </div>
              <div className="p-3 bg-secondary/20 rounded-lg">
                <div className="text-2xl font-bold text-primary">{gameResults.totalThreats}</div>
                <div className="text-sm text-muted-foreground">Threats Found</div>
              </div>
              <div className="p-3 bg-secondary/20 rounded-lg">
                <div className="text-2xl font-bold text-primary">{threatModel.nodes.length}</div>
                <div className="text-sm text-muted-foreground">Components</div>
              </div>
            </div>

            <Separator />

            <div>
              <h4 className="font-medium mb-3">Final Leaderboard</h4>
              <div className="space-y-2">
                {gameResults.players.map((player, index) => (
                  <div key={player.id} className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                        index === 0 ? 'bg-yellow-500 text-black' :
                        index === 1 ? 'bg-gray-400 text-black' :
                        index === 2 ? 'bg-orange-500 text-black' :
                        'bg-secondary text-secondary-foreground'
                      }`}>
                        {index + 1}
                      </div>
                      <span className="font-medium">{player.name}</span>
                      {player.isHost && <Badge variant="outline">Host</Badge>}
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-primary">{player.score} pts</div>
                      <div className="text-xs text-muted-foreground">
                        {player.threatsSubmitted} threats
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Button 
              onClick={() => setGameState('lobby')}
              className="w-full bg-gradient-primary hover:shadow-cyber transition-all duration-300"
            >
              Play Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
};