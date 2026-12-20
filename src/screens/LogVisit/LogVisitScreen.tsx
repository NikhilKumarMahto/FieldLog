import { useEffect, useState, useRef, type ComponentRef } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { useFormik } from 'formik';
import { AppText } from '../../components/AppText';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePreventRemove } from '@react-navigation/native';
import { Action } from '../../components/Action';
import type { ScreenProps } from '../../navigation/RootNavigator';
import { useVisits } from '../../providers/VisitsProvider';
import { AppInput } from '../../components/AppInput';
import { Metrics } from '../../theme/Metrics';
import { outcomes } from '../../visits';
import { styles } from './LogVisitScreen.styles';
import { initialValues, visitSchema } from './visitForm';

export function LogVisitScreen({ navigation }: ScreenProps<'LogVisit'>) {
  const { save } = useVisits();
  const [saved, setSaved] = useState(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const noteTop = useRef(0);
  const noteFocused = useRef(false);
  const submitting = useRef(false);
  const form = useFormik({
    initialValues,
    validationSchema: visitSchema,
    async onSubmit({ shop, note, outcome }, helpers) {
      if (submitting.current || !outcome) return;
      submitting.current = true;
      helpers.setStatus(undefined);
      try {
        await save({ shop: shop.trim(), note: note.trim(), outcome });
        setSaved(true);
      } catch {
        submitting.current = false;
        helpers.setStatus(
          'Visit wasn’t saved. Check your phone storage and try again.',
        );
      }
    },
  });
  const { values, errors, touched, dirty, isSubmitting, submitCount } = form;
  const saving = isSubmitting || saved;

  function revealNote() {
    if (noteFocused.current) {
      scroll.current?.scrollTo({ y: noteTop.current, animated: true });
    }
  }

  const lastSubmit = useRef(0);
  useEffect(() => {
    if (isSubmitting || submitCount === lastSubmit.current) return;
    lastSubmit.current = submitCount;
    if (errors.shop || errors.outcome) {
      scroll.current?.scrollTo({ y: 0 });
    } else if (errors.note || form.status) {
      scroll.current?.scrollTo({ y: noteTop.current });
    }
  }, [submitCount, isSubmitting, errors, form.status]);

  usePreventRemove(dirty && !saved, ({ data }) => {
    if (submitting.current) return;
    Alert.alert('Discard this visit?', 'Your entries haven’t been saved.', [
      { text: 'Keep editing', style: 'cancel' },
      {
        text: 'Discard',
        style: 'destructive',
        onPress: () => navigation.dispatch(data.action),
      },
    ]);
  });

  // Pop only after the navigation guard has released the committed draft.
  useEffect(() => {
    if (saved) navigation.goBack();
  }, [navigation, saved]);

  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <SafeAreaView style={styles.fill}>
        <ScrollView
          ref={scroll}
          onLayout={revealNote}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.form}
        >
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.goBack()}
            disabled={saving}
            hitSlop={Metrics.layout.hitSlop}
          >
            <AppText variant="brand">‹ Today’s visits</AppText>
          </Pressable>
          <AppText variant="title" accessibilityRole="header">
            Log a visit
          </AppText>
          <AppInput
            label="Shop name"
            value={values.shop}
            editable={!saving}
            onChangeText={form.handleChange('shop')}
            onBlur={form.handleBlur('shop')}
            error={touched.shop ? errors.shop : undefined}
            placeholder="Enter shop name"
            autoCapitalize="words"
          />
          <AppText variant="label">Outcome</AppText>
          <View style={styles.options}>
            {outcomes.map(item => (
              <Pressable
                key={item}
                accessibilityRole="radio"
                disabled={saving}
                accessibilityState={{ checked: values.outcome === item }}
                onPress={() => form.setFieldValue('outcome', item)}
                style={[
                  styles.option,
                  item === values.outcome && styles.selected,
                ]}
              >
                <AppText style={styles.choice}>
                  {item === values.outcome ? '✓  ' : ''}
                  {item}
                </AppText>
              </Pressable>
            ))}
          </View>
          {touched.outcome && errors.outcome && (
            <AppText variant="error" accessibilityRole="alert">
              {errors.outcome}
            </AppText>
          )}
          <View
            style={styles.noteField}
            onLayout={event => {
              noteTop.current = event.nativeEvent.layout.y;
              revealNote();
            }}
          >
            <AppInput
              label="Note"
              optional
              value={values.note}
              onChangeText={form.handleChange('note')}
              onFocus={() => {
                noteFocused.current = true;
                revealNote();
              }}
              onBlur={event => {
                noteFocused.current = false;
                form.handleBlur('note')(event);
              }}
              error={touched.note ? errors.note : undefined}
              editable={!saving}
              multiline
              placeholder="Anything to remember?"
              style={styles.note}
            />
          </View>
          {!!form.status && (
            <AppText accessibilityRole="alert" variant="error">
              {form.status}
            </AppText>
          )}
          <Action
            label={saving ? 'Saving…' : 'Save visit'}
            onPress={() => {
              Keyboard.dismiss();
              form.handleSubmit();
            }}
            disabled={saving}
          />
          <AppText variant="hint">
            Saved on this phone. Syncs when online.
          </AppText>
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}
