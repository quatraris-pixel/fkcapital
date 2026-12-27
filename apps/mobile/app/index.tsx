import { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

interface Coin {
  symbol: string;
  name: string;
  current_price: number;
  price_change_percentage_24h: number;
}

export default function HomeScreen() {
  const [coins, setCoins] = useState<Coin[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const res = await fetch(
        'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1&price_change_percentage=24h',
      );
      const data = await res.json();
      if (Array.isArray(data)) setCoins(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Text style={styles.title}>Crypto Platform</Text>
      <Text style={styles.sub}>iOS · Android · Mode Simulation</Text>

      {loading ? (
        <ActivityIndicator color="#F0B90B" style={{ marginTop: 40 }} />
      ) : (
        <ScrollView
          style={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                load();
              }}
              tintColor="#F0B90B"
            />
          }
        >
          {coins.map((c, i) => {
            const change = c.price_change_percentage_24h ?? 0;
            return (
              <View key={c.symbol + i} style={styles.row}>
                <View>
                  <Text style={styles.symbol}>{c.symbol.toUpperCase()}</Text>
                  <Text style={styles.name}>{c.name}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.price}>
                    $
                    {c.current_price < 1
                      ? c.current_price.toFixed(6)
                      : c.current_price.toLocaleString('en-US', {
                          maximumFractionDigits: 2,
                        })}
                  </Text>
                  <Text
                    style={{
                      color: change >= 0 ? '#0ECB81' : '#F6465D',
                      fontSize: 12,
                    }}
                  >
                    {change >= 0 ? '+' : ''}
                    {change.toFixed(2)}%
                  </Text>
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b0e11',
    paddingTop: 56,
    paddingHorizontal: 16,
  },
  title: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700',
  },
  sub: {
    color: '#848e9c',
    fontSize: 13,
    marginTop: 4,
    marginBottom: 16,
  },
  list: { flex: 1 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1e2329',
  },
  symbol: { color: '#fff', fontWeight: '600', fontSize: 16 },
  name: { color: '#848e9c', fontSize: 12, marginTop: 2 },
  price: { color: '#fff', fontWeight: '600', fontSize: 15 },
});
