import { SearchOutlined, ShopOutlined } from "@ant-design/icons"
import { Flex, Input, Select, Typography, Layout } from "antd"
const { Header } = Layout;
const { Text } = Typography;

import Btn from "../Button/Button"


function HeaderP({ title, searchPlaceHolder, searchOptions, allSearchText, search, setSearch, option, setOption }) {

    return <Header
        style={{
            background: '#fbf8f3',
            borderBottom: '1px solid #e5dccf',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 20px',
            gap: 12,
        }}
    >
        <Flex align="center" gap={8}>
            <ShopOutlined style={{ color: '#b8522d', fontSize: 20 }} />
            <Text strong style={{ fontSize: 16 }}>{title}</Text>
        </Flex>

        <Flex gap={12} wrap>
            <Select
                value={option}
                onChange={setOption}
                style={{ minWidth: 150 }}
                options={searchOptions.map((o) => ({ value: o, label: o === 'כל הערים' ? allSearchText : o }))}
            />
            <Input
                placeholder={searchPlaceHolder}
                prefix={<SearchOutlined />}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                allowClear
                style={{ flex: 1, minWidth: 220 }}
            />
        </Flex>

        <Flex gap={8}>
            <Btn type="default" text="התחברות" />
            <Btn type="primary" text="הרשמה" />
        </Flex>

    </Header>
}

export default HeaderP