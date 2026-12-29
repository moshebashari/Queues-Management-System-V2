import { Flex, Grid, Layout, Typography } from "antd";
const { Content } = Layout;
const { Title } = Typography;
import { useEffect, useState, useMemo } from "react";
import HeaderP from "../components/Header/Header";
import ListCard from "../components/ListCard/ListCard";
import Search from "../components/Search/Search";

const { useBreakpoint } = Grid;

export default function HomePgae() {
    const [data, setData] = useState({ data: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [city, setCity] = useState('כל הערים');

    const list = Array.isArray(data?.data) ? data.data : [];

    const screens = useBreakpoint();
    const isMobile = !screens.md; // קטן מ-768px

    const cities = useMemo(
        () => ['כל הערים', ...new Set(list.map((b) => b.city).filter(Boolean))],
        [list]
    );

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return list.filter((b) => {
            const matchCity = city === 'כל הערים' || b.city === city;
            const name = (b.name || '').toLowerCase();
            const bCity = (b.city || '').toLowerCase();
            const matchText = !q || name.includes(q) || bCity.includes(q);
            return matchCity && matchText;
        });
    }, [list, search, city]);

    const israelTime = new Date().toLocaleTimeString('he-IL', {
        timeZone: 'Asia/Jerusalem',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });

    useEffect(() => {
        const controller = new AbortController();

        async function loadHome() {
            try {
                setLoading(true);
                setError('');

                const res = await fetch('/api/home', {
                    credentials: 'include',
                    headers: { Accept: 'application/json' },
                    signal: controller.signal,
                });

                if (!res.ok) {
                    throw new Error(`שגיאת שרת (${res.status})`);
                }
                const json = await res.json();
                setData(json && Array.isArray(json.data) ? json : { data: [] });
            } catch (err) {
                if (err.name !== 'AbortError') {
                    setError(err.message || 'שגיאה בטעינת הנתונים');
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        loadHome();
        return () => controller.abort();
    }, []);
    if (loading) return <p>טוען...</p>
    if (error) return <p>{error}</p>
    return (
        <Layout style={{ minHeight: '100vh' }}>
            <HeaderP title="פורטל המספרות" searchPlaceHolder="חפש מספרה או עיר..." searchOptions={cities} allSearchText="כל הערים" search={search} setSearch={setSearch} option={city} setOption={setCity} />
            {/* {isMobile ?
                <div style={{backgroundColor: '#fbf8f3', padding: '5px 16px 5px 16px', borderBlock: '1px solid #d9d9d9'}}>
                    <Search search={search} setSearch={setSearch} searchPlaceHolder="חפש מספרה או עיר..." /> 
                </div> : <></>
            } */}
            <Content style={{ maxWidth: 920, width: '100%', margin: '0 auto', padding: '24px 16px' }}>
                <Flex vertical gap={12}>
                    {!isMobile ?
                        <Title level={3} style={{ marginTop: 0, alignSelf: 'flex-start' }}>כל המספרות במקום אחד</Title> : <></>
                    }
                    {filtered.map((shop) => (
                        <ListCard key={shop.id}
                            size="small"
                            name={shop.name}
                            city={shop.city}
                            uuid={shop.uuid}
                            hours={`${shop.start_time?.slice(0, 5) ?? "--:--"} - ${shop.end_time?.slice(0, 5) ?? "--:--"}`}
                            isOpen={israelTime >= shop.start_time && israelTime < shop.end_time} />
                    ))}
                </Flex>
            </Content>
        </Layout>
    )
}