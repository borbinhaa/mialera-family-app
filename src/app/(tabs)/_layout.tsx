import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ChartIcon, ChatIcon, HomeIcon, UserIcon } from '@/components/icons';
import { useFamilyStore } from '@/store/useFamilyStore';
import { colors, fonts } from '@/theme/tokens';

export default function TabsLayout() {
  const { t } = useTranslation();
  const abertos = useFamilyStore((s) => s.pedidos.filter((p) => p.status === 'aberto').length);
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.greenDeep,
        tabBarInactiveTintColor: colors.ink42,
        tabBarLabelStyle: { fontFamily: fonts.inter600, fontSize: 11.5 },
        tabBarStyle: { backgroundColor: colors.bgCard, borderTopColor: colors.ink08 },
        sceneStyle: { backgroundColor: colors.bgApp },
      }}>
      <Tabs.Screen name="index" options={{ title: t('tabs.familia'), tabBarIcon: ({ color }) => <HomeIcon color={color} /> }} />
      <Tabs.Screen
        name="pedidos"
        options={{
          title: t('tabs.pedidos'),
          tabBarIcon: ({ color }) => <ChatIcon color={color} />,
          tabBarBadge: abertos > 0 ? abertos : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.sandInk, fontFamily: fonts.inter700, fontSize: 10 },
        }}
      />
      <Tabs.Screen name="semana" options={{ title: t('tabs.semana'), tabBarIcon: ({ color }) => <ChartIcon color={color} /> }} />
      <Tabs.Screen name="conta" options={{ title: t('tabs.conta'), tabBarIcon: ({ color }) => <UserIcon color={color} /> }} />
    </Tabs>
  );
}
