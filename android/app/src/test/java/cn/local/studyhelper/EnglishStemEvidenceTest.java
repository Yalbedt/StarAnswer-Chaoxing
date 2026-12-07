package cn.local.studyhelper;
import org.junit.Test;
import static org.junit.Assert.*;
public class EnglishStemEvidenceTest {
    @Test public void blankAndOcrPunctuationNoiseCanMatchAuthoritativeNativeProse(){assertTrue(OcrBinding.sameEnglishStem("The team leader, ______ leadership skills are excellent, led us to complete the project ahead of schedule.","The team leader,. leadership skills are excellent, led us to complete the project ah ead of schedule."));}
    @Test public void changedOrMissingWordsAreRejected(){assertFalse(OcrBinding.sameEnglishStem("The team did not complete the project.","The team did complete the project."));assertFalse(OcrBinding.sameEnglishStem("The team leader was excellent.","The team teacher was excellent."));}
    @Test public void differentNumericPunctuationIsRejected(){assertFalse(OcrBinding.sameEnglishStem("Choose the answer for 1.5 dollars.","Choose the answer for 15 dollars."));assertFalse(OcrBinding.sameEnglishStem("The distance is 1/2 kilometre.","The distance is 12 kilometre."));}
    @Test public void mathSymbolsAndSuperscriptsCannotUseProseTolerance(){assertFalse(OcrBinding.sameEnglishStem("Compare the numbers x² and x₂.","Compare the numbers x2 and x2."));assertFalse(OcrBinding.sameEnglishStem("Compare the numbers x + y.","Compare the numbers x y."));}
    @Test public void nonEnglishAndVeryShortFragmentsCannotUseProseTolerance(){assertFalse(OcrBinding.sameEnglishStem("请比较这些数值1和2。","请比较这些数值1和2"));assertFalse(OcrBinding.sameEnglishStem("A student.","A student"));}
}
