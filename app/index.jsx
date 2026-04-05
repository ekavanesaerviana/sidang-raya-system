import { StyleSheet, Text, View, Image, Dimensions } from 'react-native';
import { Link } from 'expo-router';

import Logo from '../assets/img/SR_light.png';

const windowWidth = Dimensions.get('window').width;
const imageSize = windowWidth * 0.7; // Lebih kecil agar tidak terlalu besar

const Home = () => {
    return (
        <View style={styles.container}>
            <Image
                source={Logo}
                style={[styles.img, { width: imageSize, height: imageSize }]}
                resizeMode="contain"
            />
            <Link href="/auth/register" style={styles.link}>
                <Text style={styles.linkText}>Register</Text>
            </Link>

            <Link href="/auth/login" style={styles.link}>
                <Text style={styles.linkText}>Login</Text>
            </Link>
        </View>
    );
};

export default Home;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 20,
        backgroundColor: '#fff',
    },
    title: {
        fontWeight: 'bold',
        fontSize: 20,
        marginBottom: 20,
    },
    img: {
        marginBottom: 30,
    },
    link: {
        marginVertical: 10,
        borderBottomWidth: 1,
        borderColor: '#ccc',
    },
    linkText: {
        fontSize: 18,
        color: '#007AFF',
    },
});
