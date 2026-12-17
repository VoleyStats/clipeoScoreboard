import { Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { popupPadding } from '../layout';
import { backdropIn, popIn } from '../motion';
import type { ScoringRule } from '../types';
import { describeRule } from './RuleEditor';
import { t } from '../i18n';
import { C, F } from '../theme';

interface Props {
  visible: boolean;
  rules: ScoringRule[];
  activeId: string;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onClose: () => void;
}

export function RulePicker({ visible, rules, activeId, onSelect, onCreate, onClose }: Props) {
  const { height } = useWindowDimensions();
  const pad = popupPadding(useSafeAreaInsets(), 24);
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} supportedOrientations={['portrait', 'landscape']}>
      <Animated.View entering={backdropIn} style={{ flex: 1 }}>
      <Pressable style={[styles.backdrop, pad]} onPress={onClose}>
        <Animated.View entering={popIn} style={[styles.sheet, { maxHeight: height - pad.paddingTop - pad.paddingBottom }]} onStartShouldSetResponder={() => true}>
          <Text style={styles.title}>{t.scoringMode}</Text>
          <ScrollView style={styles.scroll} contentContainerStyle={styles.list}>
          {rules.map((r, i) => {
            const active = r.id === activeId;
            return (
              <Animated.View key={r.id} entering={FadeInDown.delay(60 + i * 30).duration(200)}>
              <Pressable
                onPress={() => onSelect(r.id)}
                style={({ pressed }) => [styles.item, active && styles.itemActive, pressed && { opacity: 0.6 }]}
              >
                <Text style={[styles.name, active && { color: C.onVolt }]}>{r.name}</Text>
                <Text style={[styles.desc, active && { color: C.onVolt, opacity: 0.7 }]}>{describeRule(r)}</Text>
              </Pressable>
              </Animated.View>
            );
          })}
          <Pressable onPress={onCreate} style={({ pressed }) => [styles.item, styles.create, pressed && { opacity: 0.6 }]}>
            <Text style={[styles.name, { color: C.brandLight }]}>{t.createRule}</Text>
          </Pressable>
          </ScrollView>
        </Animated.View>
      </Pressable>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(7,10,18,0.7)', alignItems: 'center', justifyContent: 'center' },
  // Con muchos modos (o en horizontal) la lista se desplaza en vez de salirse de la pantalla
  scroll: { flexGrow: 0, flexShrink: 1 },
  list: { gap: 4 },
  sheet: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 18, padding: 8, width: '100%', maxWidth: 380, gap: 4 },
  title: { color: C.muted, fontSize: 12, fontFamily: F.bold, letterSpacing: 1.5, textTransform: 'uppercase', padding: 10, paddingBottom: 4 },
  create: { borderWidth: 1, borderColor: C.line, borderStyle: 'dashed', marginTop: 4 },
  item: { paddingVertical: 14, paddingHorizontal: 16, borderRadius: 12 },
  itemActive: { backgroundColor: C.volt },
  name: { color: C.text, fontSize: 18, fontFamily: F.displaySemi },
  desc: { color: C.muted, fontSize: 13, marginTop: 2, fontFamily: F.regular },
});
