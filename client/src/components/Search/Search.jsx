import { SearchOutlined } from "@ant-design/icons"
import { Input, theme } from 'antd';
import { useSystemDarkMode } from '../../hooks/useSystemDarkMode';


function Search({ search, setSearch, searchPlaceHolder, style }) {
  const isDark = useSystemDarkMode();
  const { token } = theme.useToken();

  return (
    <Input
      placeholder={searchPlaceHolder}
      prefix={<SearchOutlined />}
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      allowClear
      style={{
        flex: 1,
        minWidth: 220,
        backgroundColor: isDark ? token.colorBgContainer : '#ffffff',
        color: token.colorText,
        ...style,
      }}
    />
  );
}


export default Search