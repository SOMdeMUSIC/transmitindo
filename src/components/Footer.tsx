export default function Footer({ version }: { version: string }) {
    return (
        <footer className="tx-rodape">
            <span>TRANSMITINDO</span>
            <span className="tx-rodape-assinatura">Criado por: André Lima - Salvador - BA - Brasil</span>
            <span>V{version}</span>
        </footer>
    );
}
