import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AlbumPage } from './pages/AlbumPage.tsx';
import { AvatarShopPage } from './pages/AvatarShopPage.tsx';
import { BadgesPage } from './pages/BadgesPage.tsx';
import { BooksPage } from './pages/BooksPage.tsx';
import { ExamPage } from './pages/ExamPage.tsx';
import { GuestTrialPage } from './pages/GuestTrialPage.tsx';
import { HistoryPage } from './pages/HistoryPage.tsx';
import { IslandPage } from './pages/IslandPage.tsx';
import { KvkkPage } from './pages/KvkkPage.tsx';
import { MistakesPage } from './pages/MistakesPage.tsx';
import { ParentPage } from './pages/ParentPage.tsx';
import { PetPage } from './pages/PetPage.tsx';
import { PetQuestPage } from './pages/PetQuestPage.tsx';
import { PrizesPage } from './pages/PrizesPage.tsx';
import { ResultsPage } from './pages/ResultsPage.tsx';
import { RiddlesPage } from './pages/RiddlesPage.tsx';
import { RotationLabPage } from './pages/RotationLabPage.tsx';
import { WhoIsPlaying } from './pages/WhoIsPlaying.tsx';
import { WorldMap } from './pages/WorldMap.tsx';
import { useAppStore } from './store/useAppStore.ts';

export function App() {
  const init = useAppStore((s) => s.init);

  useEffect(() => {
    init();
  }, [init]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    StatusBar.setBackgroundColor({ color: '#7cc6fe' }).catch(() => {});
    StatusBar.setStyle({ style: Style.Light }).catch(() => {});

    const subPromise = CapApp.addListener('backButton', () => {
      const hash = window.location.hash;
      if (!hash || hash === '#/' || hash === '#') {
        CapApp.exitApp();
      } else {
        window.history.back();
      }
    });
    return () => {
      subPromise.then((h) => h.remove()).catch(() => {});
    };
  }, []);

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<WhoIsPlaying />} />
        <Route path="/map" element={<WorldMap />} />
        <Route path="/island/:subject" element={<IslandPage />} />
        <Route path="/exam" element={<ExamPage />} />
        <Route path="/results" element={<ResultsPage />} />
        <Route path="/avatar" element={<AvatarShopPage />} />
        <Route path="/album" element={<AlbumPage />} />
        <Route path="/books" element={<BooksPage />} />
        <Route path="/badges" element={<BadgesPage />} />
        <Route path="/prizes" element={<PrizesPage />} />
        <Route path="/riddles" element={<RiddlesPage />} />
        <Route path="/pet" element={<PetPage />} />
        <Route path="/pet-quest" element={<PetQuestPage />} />
        <Route path="/bilsem-rotation" element={<RotationLabPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/mistakes" element={<MistakesPage />} />
        <Route path="/parent" element={<ParentPage />} />
        <Route path="/kvkk" element={<KvkkPage />} />
        <Route path="/gizlilik" element={<Navigate to="/kvkk" replace />} />
        <Route path="/deneme" element={<GuestTrialPage />} />
        <Route path="/ucretsiz-dene" element={<Navigate to="/deneme" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
