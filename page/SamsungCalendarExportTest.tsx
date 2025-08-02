// ICSCalendarExport.tsx
import React from 'react';
import {
  View,
  Text,
  Button,
  Alert,
  Platform,
  StyleSheet,
} from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';

const ICSCalendarExport = () => {
  // 일정 배열 생성 (3일 간 각각의 일정 추가)
  const generateICSContent = (): string => {
    const formatDate = (date: Date) =>
      date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

    const now = new Date();

    // 3개의 일정 생성
    const events = Array.from({ length: 3 }, (_, i) => {
      const start = new Date(now.getTime() + i * 24 * 60 * 60 * 1000 + 13 * 60 * 60 * 1000); // i일 후 13시
      const end = new Date(start.getTime() + 60 * 60 * 1000); // 1시간 일정

      return [
        'BEGIN:VEVENT',
        `UID:${Date.now() + i}@yourapp.com`,
        `DTSTAMP:${formatDate(now)}`,
        `DTSTART:${formatDate(start)}`,
        `DTEND:${formatDate(end)}`,
        `SUMMARY:테스트 일정 Day ${i + 1}`,
        'DESCRIPTION:Expo에서 생성한 반복 테스트 일정입니다.',
        'LOCATION:서울 삼성동',
        'END:VEVENT',
      ].join('\n');
    });

    return [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//YourApp//Schedule 1.0//EN',
      ...events,
      'END:VCALENDAR',
    ].join('\n');
  };

  const exportICS = async () => {
    try {
      const icsContent = generateICSContent();
      const fileUri = FileSystem.cacheDirectory + 'events.ics';

      // 파일 저장
      await FileSystem.writeAsStringAsync(fileUri, icsContent, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      // Android 저장소 권한 요청
      if (Platform.OS === 'android') {
        const { status } = await MediaLibrary.requestPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('권한 거부됨', '저장소 접근 권한이 필요합니다.');
          return;
        }
      }

      // 공유
      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/calendar',
        dialogTitle: '캘린더에 일정 추가하기',
        UTI: 'public.ics',
      });
    } catch (error) {
      console.error('ICS 내보내기 오류:', error);
      Alert.alert('에러', '일정 파일 생성 또는 공유 중 오류 발생');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📆 여러 일정 .ics 내보내기</Text>
      <Text style={styles.description}>
        오늘부터 3일 간 매일 13시에 시작하는 일정 3개가 포함된 .ics 파일을 생성하고 공유합니다.
      </Text>
      <Button title="일정 내보내기" onPress={exportICS} />
    </View>
  );
};

export default ICSCalendarExport;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    marginBottom: 24,
    textAlign: 'center',
    color: '#555',
  },
});
