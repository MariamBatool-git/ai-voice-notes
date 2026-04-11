import { colors } from "@/constants/appColors";
import React from "react";
import { ActivityIndicator, Modal, StyleSheet, View } from "react-native";

interface LoadingModalProps {
    visible: boolean;
}

export default function LoadingModal({ visible }: LoadingModalProps) {
    return (
        <Modal
            transparent={false}
            presentationStyle="fullScreen"
            visible={visible}
            style={styles.loadingModal}
        >
            <View style={{flex : 1, justifyContent : 'center',
        alignItems : "center"}}>
            <ActivityIndicator color={colors.coffeePotLight} size={"large"}/>
            </View>
            
        </Modal>
    )
}

const styles = StyleSheet.create({
    loadingModal: {
        display : 'flex',
        justifyContent : 'center',
        alignItems : "center"
    }
})