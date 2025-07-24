import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

export default function InvoicePaidCheckbox({ paid, onToggle, size = 24 }) {
  return (
    <TouchableOpacity onPress={onToggle} activeOpacity={0.7} style={{ marginRight: 8 }}>
      <View style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 2,
        borderColor: paid ? '#22c55e' : '#bbb',
        backgroundColor: paid ? '#22c55e' : 'white',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        {paid && (
          <Svg width={size * 0.7} height={size * 0.7} viewBox="0 0 20 20" fill="none">
            <Path d="M5 10.5L9 14L15 7" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        )}
      </View>
    </TouchableOpacity>
  );
} 