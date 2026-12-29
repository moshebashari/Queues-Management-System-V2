import { BorderTopOutlined, SearchOutlined, ShopOutlined } from "@ant-design/icons"
import { Flex, Grid, Select, Typography, Layout, theme } from "antd"
const { Header } = Layout;
const { Text } = Typography;

import Btn from "../Button/Button"
import Search from "../Search/Search";

const { useBreakpoint } = Grid;


function HeaderP({ title, searchPlaceHolder, searchOptions, allSearchText, search, setSearch, option, setOption }) {

    const screens = useBreakpoint();
    const isPhone = !screens.sm;       // מתחת ל-576px
    const isMobile = !screens.md; // קטן מ-768px
    const { token } = theme.useToken();


    return <Header
        style={{
            // background: '#fbf8f3',
            borderBottom: '1px solid #e5dccf',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'stretch',
            padding: '10px 20px',
            gap: 12,
            paddingInline: 0,
            height: 'auto',
            minHeight: 64,
            lineHeight: 'normal',
        }}
    >
        <Flex
            style={{paddingBottom: isMobile ? 12: 0, paddingInline: 16, width: '100%', borderBottom: isMobile ? `1px solid rgb(229, 220, 207)` : 0 }}
            align="center"
            justify="space-between"
        >
            <Flex align="center" gap={8}>
                <ShopOutlined style={{ color: '#b8522d', fontSize: 20 }} />
                {!isPhone ? <Text strong style={{ fontSize: 16 }}>{title}</Text> : <></>}
            </Flex>

            <Flex gap={12} wrap>
                <Select
                    value={option}
                    onChange={setOption}
                    style={{ minWidth: 150 }}
                    options={searchOptions.map((o) => ({ value: o, label: o === 'כל הערים' ? allSearchText : o }))}
                />
                {!isMobile ? <Search search={search} setSearch={setSearch} searchPlaceHolder={searchPlaceHolder} /> : <></>}
            </Flex>

            <Flex gap={8}>
                <Btn type="primary" text="התחברות / הרשמה" style={{ fontSize: 12 }} />
                {/* {!isPhone ? <Btn type="primary" text="הרשמה" /> : <></>} */}
            </Flex>
        </Flex>
        {isMobile ? <Flex style={{paddingInline: 16}}><Search search={search} setSearch={setSearch} searchPlaceHolder={searchPlaceHolder} /></Flex> : <></>}
    </Header >
}

export default HeaderP