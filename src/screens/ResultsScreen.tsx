import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { generateRoutes, GroqRouteResponse, RouteOption } from '../services/groqService';
import { Clock, DollarSign, Leaf, Zap, ChevronRight, AlertTriangle } from 'lucide-react-native';

export default function ResultsScreen({ route, navigation }: any) {
    const { origin, destination } = route.params;
    const [response, setResponse] = useState<GroqRouteResponse | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            setLoading(true);
            const res = await generateRoutes(origin, destination);
            setResponse(res);
            setLoading(false);
        })();
    }, [origin, destination]);

    const getCategoryIcon = (category: string) => {
        const cat = category?.toLowerCase() || '';
        if (cat.includes('fast') || cat.includes('duration')) return <Zap size={24} color="#000" />;
        if (cat.includes('cheap') || cat.includes('cost')) return <DollarSign size={24} color="#000" />;
        if (cat.includes('eco')) return <Leaf size={24} color="#000" />;
        return <Clock size={24} color="#000" />;
    };

    const renderItem = ({ item }: { item: RouteOption }) => {
        const modes = item.segments.map(seg => seg.mode.toUpperCase()).join(' → ');
        const isHighRisk = item.transfer_risk_level === 'HIGH';

        return (
            <TouchableOpacity
                style={styles.card}
                onPress={() => navigation.navigate('JourneyDetails', { routeOption: item, summary: response?.journey_summary })}
            >
                <View style={styles.cardHeader}>
                    <View style={styles.categoryContainer}>
                        {getCategoryIcon(response?.journey_summary?.optimization_mode || 'balanced')}
                        <Text style={styles.categoryText}>Score: {item.overall_score}/100</Text>
                    </View>
                    <Text style={styles.costText}>{item.total_estimated_cost} {response?.currency || 'INR'}</Text>
                </View>

                <View style={styles.cardBody}>
                    <Text style={styles.durationText}>{item.total_duration} total</Text>
                    <Text style={styles.modesText} numberOfLines={1}>{modes}</Text>
                    {isHighRisk && (
                        <View style={styles.riskBadge}>
                            <AlertTriangle size={14} color="#d9534f" />
                            <Text style={styles.riskText}>High Transfer Risk</Text>
                        </View>
                    )}
                </View>

                <View style={styles.cardFooter}>
                    <Text style={styles.detailsText}>View timeline</Text>
                    <ChevronRight size={20} color="#666" />
                </View>
            </TouchableOpacity>
        );
    };

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#000" />
                <Text style={styles.loadingText}>Computing intelligent logistics...</Text>
            </View>
        );
    }

    if (response?.status === 'INSUFFICIENT_TRANSPORT_DATA' || response?.status === 'ROUTE_CONSTRUCTION_FAILED') {
        return (
            <View style={styles.centered}>
                <AlertTriangle size={48} color="#d9534f" />
                <Text style={styles.errorText}>Could not compute routes.</Text>
                <Text style={styles.errorSubtext}>{response.reason || 'Insufficient transport data for this origin and destination.'}</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.headerTitle}>Intelligent Routes</Text>
            <Text style={styles.subtitle}>{origin} to {destination}</Text>
            <FlatList
                data={response?.route_options || []}
                keyExtractor={(item) => item.route_id || Math.random().toString()}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={() => (
                    <Text style={styles.emptyText}>No routes found.</Text>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f9f9f9', paddingTop: 50 },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
    loadingText: { marginTop: 20, fontSize: 16, color: '#666' },
    errorText: { marginTop: 20, fontSize: 20, fontWeight: 'bold', color: '#000' },
    errorSubtext: { marginTop: 10, fontSize: 16, color: '#666', textAlign: 'center' },
    headerTitle: { fontSize: 28, fontWeight: 'bold', paddingHorizontal: 20, color: '#000' },
    subtitle: { fontSize: 16, color: '#666', paddingHorizontal: 20, paddingBottom: 15, marginTop: 5 },
    listContent: { paddingHorizontal: 20, paddingBottom: 20 },
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 15,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    categoryContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    categoryText: {
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 8,
        color: '#000',
    },
    costText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000',
    },
    cardBody: {
        marginBottom: 15,
    },
    durationText: {
        fontSize: 16,
        color: '#444',
        marginBottom: 4,
    },
    modesText: {
        fontSize: 14,
        color: '#888',
    },
    riskBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fdf0f0',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        alignSelf: 'flex-start',
        marginTop: 8,
    },
    riskText: {
        fontSize: 12,
        color: '#d9534f',
        marginLeft: 4,
        fontWeight: 'bold',
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
        paddingTop: 10,
    },
    detailsText: {
        fontSize: 14,
        color: '#666',
        fontWeight: '500',
    },
    emptyText: {
        textAlign: 'center',
        color: '#666',
        marginTop: 50,
        fontSize: 16,
    }
});
