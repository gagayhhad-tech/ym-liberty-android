import java.io.File;
import com.android.tools.smali.baksmali.Baksmali;
import com.android.tools.smali.baksmali.BaksmaliOptions;
import com.android.tools.smali.dexlib2.DexFileFactory;
import com.android.tools.smali.dexlib2.Opcodes;
import com.android.tools.smali.dexlib2.dexbacked.DexBackedDexFile;
import com.android.tools.smali.dexlib2.iface.MultiDexContainer;
public final class DisassembleNative {
    public static void main(String[] args) throws Exception {
        MultiDexContainer<? extends DexBackedDexFile> dex = DexFileFactory.loadDexContainer(new File(args[0]), Opcodes.forApi(26));
        BaksmaliOptions options = new BaksmaliOptions();
        options.apiLevel = 26;
        if (!Baksmali.disassembleDexFile(dex.getEntry(dex.getDexEntryNames().get(0)).getDexFile(),new File(args[1]),1,options))throw new IllegalStateException("Native disassembly failed");
    }
}
